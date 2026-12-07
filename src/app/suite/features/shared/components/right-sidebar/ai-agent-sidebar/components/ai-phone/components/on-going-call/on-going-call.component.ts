import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewContainerRef,
} from '@angular/core';
import {
  Room,
  RemoteParticipant,
  LocalTrackPublication,
  Track,
  RemoteTrack,
  RemoteTrackPublication,
  LocalParticipant,
  Participant,
  VideoPresets,
  RoomEvent,
} from 'livekit-client';
import { CallSessionDto } from 'src/app/suite/features/shared/models/telephony';
import { LivekitService } from 'src/app/suite/features/shared/services/livekit.service';

@Component({
  selector: 'app-on-going-call',
  templateUrl: './on-going-call.component.html',
  styleUrls: ['./on-going-call.component.scss'],
})
export class OnGoingCallComponent implements OnInit, OnDestroy {
  @Input() session!: CallSessionDto;
  private room!: Room;

  protected handleTrackSubscribed = (
    track: RemoteTrack,
    publication: RemoteTrackPublication,
    participant: RemoteParticipant
  ) => {
    debugger;
    if (track.kind === Track.Kind.Video || track.kind === Track.Kind.Audio) {
      // attach it to a new HTMLVideoElement or HTMLAudioElement
      const element = track.attach();
      this.renderer.appendChild(
        this.viewContainer.element.nativeElement,
        element
      );
      // parentElement.appendChild(element);
    }
  };

  protected handleTrackUnsubscribed = (
    track: RemoteTrack,
    publication: RemoteTrackPublication,
    participant: RemoteParticipant
  ) => {
    // remove tracks from all attached elements
    track.detach();
  };

  protected handleLocalTrackUnpublished = (
    track: LocalTrackPublication,
    participant: LocalParticipant
  ) => {
    // when local tracks are ended, update UI to remove them from rendering
    // track.detach();
  };

  protected handleActiveSpeakerChange = (speakers: Participant[]) => {
    // show UI indicators when participant is speaking
  };

  protected handleDisconnect = () => {
    console.log('disconnected from room');
  };

  constructor(
    private readonly renderer: Renderer2,
    private readonly viewContainer: ViewContainerRef,
    private readonly livekitService: LivekitService
  ) {}

  ngOnInit(): void {
    this.initiate();
  }

  ngOnDestroy(): void {
    if (this.room) {
      // 1. Stop and unpublish local tracks
      this.room.localParticipant.tracks.forEach((publication) => {
        const track = publication.track;
        if (track) {
          track.stop();
          this.room.localParticipant.unpublishTrack(track);
        }
      });

      // 2. Remove all event listeners (recommended)
      this.room.removeAllListeners();

      // 3. Disconnect the room
      this.room.disconnect();
    }
  }

  private async initiate() {
    try {
      // creates a new room with options
      console.log('NEW Room');
      this.room = new Room({
        // automatically manage subscribed video quality
        adaptiveStream: true,

        // optimize publishing bandwidth and CPU for published tracks
        dynacast: true,

        // default capture settings
        videoCaptureDefaults: {
          resolution: VideoPresets.h720.resolution,
        },
      });

      const url = this.session.LiveKitUrl;
      const token = this.session.LiveKitToken;

      console.log('PREPARE Room');
      // pre-warm connection, this can be called as early as your page is loaded
      await this.room.prepareConnection(url, token);

      console.log('LISTEN to Room Events');
      // set up event listeners
      this.room
        .on(RoomEvent.TrackSubscribed, this.handleTrackSubscribed)
        .on(RoomEvent.TrackUnsubscribed, this.handleTrackUnsubscribed)
        .on(RoomEvent.ActiveSpeakersChanged, this.handleActiveSpeakerChange)
        .on(RoomEvent.Disconnected, this.handleDisconnect)
        .on(RoomEvent.LocalTrackUnpublished, this.handleLocalTrackUnpublished);

      console.log('CONNECT to Room');
      // connect to room
      await this.room.connect(url, token);
      console.log('connected to room', this.room.name);

      // publish local mic tracks
      console.log('ENABLE microphone');
      if (!this.room.localParticipant.isMicrophoneEnabled) {
        await this.room.localParticipant.setMicrophoneEnabled(true);
      }
    } catch (error) {
      console.log('Room Error: ', error);
    }
  }
}
