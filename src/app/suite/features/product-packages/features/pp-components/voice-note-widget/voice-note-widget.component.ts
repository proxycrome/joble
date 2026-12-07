import { AfterViewInit, OnInit, Component, ElementRef, ViewChild } from '@angular/core';
import WaveSurfer from 'wavesurfer.js';

@Component({
  selector: 'voice-note-widget',
  templateUrl: './voice-note-widget.component.html',
  styleUrls: ['./voice-note-widget.component.scss']
})
export class VoiceNoteWidgetComponent implements OnInit, AfterViewInit {
  isPlaying: boolean = false;
  isRecording: boolean = false;
  audioSrc!: string;
  speechSignalCanvas!: HTMLCanvasElement;
  audioElement!: HTMLAudioElement;
  animationFrameId!: number;
  mediaRecorder!: MediaRecorder;
  recordedChunks: Blob[] = [];

  @ViewChild('waveform') waveformElement!: ElementRef;
  waveSurfer!: WaveSurfer;

  constructor() {}

  ngOnInit() {
    this.audioElement = new Audio();
    this.speechSignalCanvas = document.createElement('canvas');

    document.addEventListener('visibilitychange', () => {
      if (this.isRecording && document.visibilityState === 'hidden') {
        this.stopRecording();
      }
    });
  }

  ngAfterViewInit() {
    this.waveSurfer = WaveSurfer.create({
      container: this.waveformElement.nativeElement,
      waveColor: 'red',
      progressColor: 'purple',
      barWidth: 2,
      cursorWidth: 1,
      height: 100
    });

    this.waveSurfer.on('ready', () => {
      this.waveSurfer.play();
      this.isPlaying = true;
    });

    this.waveSurfer.on('finish', () => {
      this.waveSurfer.stop();
      this.isPlaying = false;
    });
  }

  togglePlayback() {
    if (this.isPlaying) {
      this.audioElement.pause();
      this.waveSurfer.pause();
      this.isPlaying = false;
    } else {
      this.audioElement.play();
      this.waveSurfer.play();
      this.isPlaying = true;
    }
    // this.isPlaying = !this.isPlaying;
  }

  toggleRecording() {
    if (this.isRecording) {
      this.stopRecording();
    } else {
      this.startRecording();
    }
    // this.isRecording = !this.isRecording;
  }

  startRecording() {
    this.recordedChunks = [];
    this.isRecording = true;
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(stream => {
        this.mediaRecorder = new MediaRecorder(stream);
        this.mediaRecorder.addEventListener('dataavailable', (event: any) => {
          if (event.data.size > 0) {
            this.recordedChunks.push(event.data);
          }
        });
        this.mediaRecorder.addEventListener('stop', () => {
          const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
          this.audioSrc = URL.createObjectURL(blob);
          this.audioElement.load();

          this.waveSurfer.load(this.audioSrc);
        });
        this.mediaRecorder.start();
      })
      .catch(error => {
        console.error('Error accessing microphone:', error);
      });
  }

  stopRecording() {
    this.isRecording = false;
    this.mediaRecorder.stop();
    const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
    this.audioSrc = URL.createObjectURL(blob);
    this.audioElement.load();

    // Reset recording indicator on the browser tab
    document.title = 'Ended Recording';

    // Stop and unload the waveform
    this.waveSurfer.stop();
    this.waveSurfer.empty();
  }


  updateSpeechSignal() {
    const audio = this.audioElement;
    const canvas = this.speechSignalCanvas;
    const context = canvas.getContext('2d');

    if (audio.paused) return;

    const currentTime = audio.currentTime;
    const duration = audio.duration;
    const width = canvas.width;
    const height = canvas.height;
    const currentTimeRatio = currentTime / duration;

    if (context) {
      context.clearRect(0, 0, width, height);
      context.fillStyle = 'red';
      context.fillRect(0, 0, width * currentTimeRatio, height);
  
      this.animationFrameId = requestAnimationFrame(() =>
        this.updateSpeechSignal()
      );
    }
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.animationFrameId);
  }
}