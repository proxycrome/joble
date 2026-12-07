import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { Subject, Observable } from 'rxjs';
import * as RecordRTC from 'recordrtc';
import { CdkDialogContainer } from '@angular/cdk/dialog';
import { Chat, Dialog } from '../model/interfaces';
import { StereoAudioRecorder } from 'recordrtc';

interface RecordedAudioOutput {
  blob: Blob;
  title: string;

  chat?: Chat;
  dialog?: Dialog;
}

@Injectable({
  providedIn: 'root',
})
export class AudioRecordingService {
  private stream: MediaStream | null = new MediaStream();
  private recorder: StereoAudioRecorder | null = null;
  private interval: any;
  private startTime: any;
  private _recorded = new Subject<RecordedAudioOutput>();
  private _recordingTime = new Subject<string>();
  private _recordingFailed = new Subject<string>();
  constructor() {}

  getRecordedBlob(): Observable<RecordedAudioOutput> {
    return this._recorded.asObservable();
  }

  getRecordedTime(): Observable<string> {
    return this._recordingTime.asObservable();
  }

  recordingFailed(): Observable<string> {
    return this._recordingFailed.asObservable();
  }

  startRecording() {
    if (this.recorder) {
      // It means recording is already started or it is already recording something
      return;
    }

    this._recordingTime.next('00:00');
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((s) => {
        this.stream = s;
        this.record();
      })
      .catch((error) => {
        this._recordingFailed.next('');
      });
  }

  abortRecording() {
    this.stopMedia();
  }

  private record() {
    this.recorder = new RecordRTC.StereoAudioRecorder(
      this.stream ?? new MediaStream(),
      {
        type: 'audio',
        mimeType: 'audio/webm',
      }
    );

    this.recorder.record();
    this.startTime = moment();
    this.interval = setInterval(() => {
      const currentTime = moment();
      const diffTime = moment.duration(currentTime.diff(this.startTime));
      const time =
        this.toString(diffTime.minutes()) +
        ':' +
        this.toString(diffTime.seconds());

      this._recordingTime.next(time);
    }, 1000);
  }
  private toString(value: number) {
    let val = '';
    if (!value) val = '00';
    if (value < 10) {
      val = '0' + value;
    } else {
      val += value; // Corrected this line
    }
    return val;
  }

  stopRecording(chat?: Chat) {
    if (this.recorder) {
      this.recorder.stop(
        (blob: any) => {
          if (this.startTime) {
            const mp3Name = encodeURIComponent(
              'audio_' + new Date().getTime() + '.mp3'
            );
            this.stopMedia();

            this._recorded.next({
              blob: blob,
              title: mp3Name,
              chat,
            });
          }
        }
        // () => {
        //   this.stopMedia();
        //   this._recordingFailed.next('');
        // }
      );
    }
  }

  stopDialogRecording(dialog: Dialog) {
    if (this.recorder) {
      this.recorder.stop(
        (blob: any) => {
          if (this.startTime) {
            const mp3Name = encodeURIComponent(
              'audio_' + new Date().getTime() + '.mp3'
            );
            this.stopMedia();

            this._recorded.next({
              blob: blob,
              title: mp3Name,
              dialog: dialog,
            });
          }
        }
        // () => {
        //   this.stopMedia();
        //   this._recordingFailed.next('');
        // }
      );
    }
  }

  pauseRecording() {
    if (this.recorder) {
      this.recorder.pause();
    }
  }

  resumeRecording() {
    if (this.recorder) {
      this.recorder.resume();
    }
  }

  private stopMedia() {
    if (this.recorder) {
      this.recorder = null;
      clearInterval(this.interval);
      this.startTime = null;
      if (this.stream) {
        this.stream.getAudioTracks().forEach((track: any) => track.stop());
        this.stream = null;
      }
    }
  }
}
