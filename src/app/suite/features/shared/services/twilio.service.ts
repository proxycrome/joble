import { Injectable } from '@angular/core';
import { Device, Call } from '@twilio/voice-sdk';
import { BehaviorSubject, Subject, take } from 'rxjs';
import { PhoneHubSessionService } from './phone-hub-session.service';
import { UiStateService } from './ui-state.service';
import { CallStatus } from '../models/telephony/call.enums';

@Injectable({ providedIn: 'root' })
export class TwilioService {
  private device: Device | undefined;
  private activeConnection: Call | undefined;
  private remoteAudio: HTMLAudioElement | undefined;

  public callStartTime = new Subject<Date | null>();
  public isLocalAudioMuted = new BehaviorSubject<boolean>(false);
  public isRemoteAudioMuted = new BehaviorSubject<boolean>(false);

  constructor(
    private readonly sessionService: PhoneHubSessionService,
    private readonly ui: UiStateService
  ) {
    this.sessionService.session.subscribe((session) => {
      switch (session?.status) {
        case CallStatus.Completed:
        case CallStatus.Cancelled:
          this.sessionService.endSession();
          this.hangUp();
          break;
      }
    });
  }

  /**
   * Initializes the Twilio Device using the token from the backend.
   */
  async initDevice(token: string) {
    console.log('Initializing Device...');
    console.log(`Connection Token [${token}]`);
    this.device = new Device(token, {
      codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU],

      // enableRingingState: true,
      sounds: {
        //   incoming: '/assets/sounds/relaxing-guitar-loop.mp3',
        //   outgoing: '/assets/sounds/drop-sound-effect.mp3',
      },
    });

    this.device.register(); // 💡 This triggers registration with Twilio using identity from token

    this.device.on('registered', () => {
      console.log('Twilio.Device is registered and ready.');
      console.log('Twilio.Device: ', this.device?.identity);
      // this.sessionService.session.pipe(take(1)).subscribe((session) => {
      //   if (session) {
      //     this.sessionService.updateSession(session.callId!, {
      //       deviceId: this.device?.identity as string,
      //     });
      //   }
      // });
    });

    this.device.on('error', (error) => {
      console.error('Twilio.Device error:', error.message);
    });

    this.device.on('outgoing', (d) => {
      console.log(d);
    });

    this.device.on('incoming', (connection: Call) => {
      // if (this.device?.isBusy) {
      //   connection.reject();
      //   return;
      // }

      if (this.activeConnection && this.activeConnection.status() === 'open') {
        connection.reject();
        return;
      }

      console.log('Accepting call...');

      connection.accept();

      connection.on('disconnect', () => {
        this.cleanUp();
      });

      connection.on('accept', () => {
        this.isLocalAudioMuted.next(connection.isMuted());
        this.callStartTime.next(new Date());
        this.sessionService.stopRinging();

        const stream = connection.getRemoteStream();
        if (stream) this.attachTwilioAudio(stream);
      });

      this.activeConnection = connection;
    });
  }

  /**
   * Makes an outbound call to another client by identity.
   * @param toClientIdentity The identity of the target client
   */
  async makeCall(
    toClientIdentity: string,
    { token, CallSid }: { token: string; CallSid: string }
  ): Promise<void> {
    if (!this.device) {
      console.error('Twilio.Device is not initialized');
      return;
    }

    try {
      const options: Device.ConnectOptions = {
        params: { To: `client:${toClientIdentity}` },
        connectToken: btoa(
          JSON.stringify({
            customParameters: {},
            parameters: { CallSid },
            signalingReconnectToken: token,
          })
        ),
      };

      this.activeConnection = await this.device.connect(options);

      this.activeConnection.on('accept', () => {
        console.log('Call connected');
      });

      this.activeConnection.on('disconnect', () => {
        console.log('Call ended');
      });

      this.activeConnection.on('error', (err: any) => {
        console.error('Call error:', err);
      });
    } catch (error) {
      console.log(error);
    }
  }

  /**
   * Hangs up the active call if any.
   */
  hangUp(): void {
    if (this.activeConnection) this.activeConnection.disconnect();
    this.cleanUp();
  }

  cleanUp() {
    if (this.remoteAudio) {
      this.remoteAudio.pause();
      this.remoteAudio.remove();
    }
    this.device?.disconnectAll();
    this.device?.destroy();
    this.activeConnection = undefined;
    this.callStartTime.next(null);
    this.ui.restoreAiCall();
    this.sessionService.stopRinging();
  }

  accept(): void {
    if (!this.activeConnection) return;
    this.activeConnection.accept();
    // this.sessionService.session.pipe(take(1)).subscribe((session) => {
    //   this.sessionService.updateSession(session?.callId!, {
    //     accepted: true,
    //   });
    // });
  }

  reject(): void {
    if (this.activeConnection) this.activeConnection.reject();
    this.cleanUp();
  }

  /**
   * Mute active call
   */
  muteCall(): void {
    if (this.activeConnection) {
      this.activeConnection.mute(true);
      this.isLocalAudioMuted.next(this.isMuted());
    }
  }

  /**
   * unMute active call
   */
  unmuteCall(): void {
    if (this.activeConnection) {
      this.activeConnection.mute(false);
      this.isLocalAudioMuted.next(this.isMuted());
    }
  }

  public toggleRemoteAudio() {
    if (!this.remoteAudio) return;
    this.remoteAudio.muted = !this.remoteAudio.muted;
    this.remoteAudio.volume = this.remoteAudio.muted ? 0.0 : 1.0;
    this.isRemoteAudioMuted.next(this.remoteAudio.muted);
  }

  private isMuted(): boolean {
    let muted = false;

    if (this.activeConnection) {
      muted = this.activeConnection.isMuted();
    }
    return muted;
  }

  private attachTwilioAudio(remoteStream: MediaStream) {
    // Cleanup previous audio if exists
    if (this.remoteAudio) {
      this.remoteAudio.pause();
      this.remoteAudio.remove();
    }

    this.remoteAudio = document.createElement('audio');
    this.remoteAudio.autoplay = true;
    this.remoteAudio.srcObject = remoteStream;
    this.remoteAudio.id = 'twilio-remote-audio';
    document.body.appendChild(this.remoteAudio);
    this.isRemoteAudioMuted.next(this.remoteAudio.muted);

    // Optional: start playing manually
    this.remoteAudio.play().catch((err) => {
      console.warn(
        'Autoplay might be blocked. Trigger manually on user interaction.',
        err
      );
    });
  }
}
