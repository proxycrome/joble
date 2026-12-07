import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { Subject, Observable } from 'rxjs';
import { CustomFile } from '../text-editor/components/editor/editor.component';
import WaveSurfer from 'wavesurfer.js';
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.js';
import { ToastrService } from 'ngx-toastr';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-audio-recorder',
  templateUrl: './audio-recorder.component.html',
  styleUrls: ['./audio-recorder.component.scss'],
  standalone: true,
  imports: [CommonModule, MatTooltipModule],
})
export class AudioRecorderComponent implements OnInit, AfterViewInit {
  @Input() toggle: Observable<void> = new Subject<void>();
  @Input() autoRecord = true;
  @Output() onRecorded = new EventEmitter<CustomFile>();
  @Output() onCancel = new EventEmitter<void>();
  @ViewChild('recordWave', { static: false })
  recordWave?: ElementRef<HTMLElement>;
  @ViewChild('playerWave', { static: false })
  playerWave?: ElementRef<HTMLElement>;
  cancelled = false;

  public iconAssets = environment.assetsIconsBaseUrl;
  public recordedTime = '';
  private wavesurfer!: WaveSurfer;
  private player!: WaveSurfer;
  private recorder!: RecordPlugin;
  private waveConfig = {
    height: 50,
    cursorColor: 'transparent',
    barGap: 2,
    barWidth: 3,
    barRadius: 8,
    barHeight: 8,
    progressColor: '#F8F8F8',
    waveColor: '#596780',
  };

  constructor(
    private readonly toastr: ToastrService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.toggle.subscribe(() => {
      if (this.isRecording) return this.stop();
      this.start();
    });
  }

  ngAfterViewInit(): void {
    this.init();
  }

  public get isRecording() {
    return this.recorder ? this.recorder.isRecording() : false;
  }

  public get isRecordPaused() {
    return this.recorder ? this.recorder.isPaused() : true;
  }

  public get isPaused() {
    return !(this.player ? this.player.isPlaying() : false);
  }

  public get playIcon() {
    return this.isPaused ? 'play-fill-grey.svg' : 'pause-fill-grey.svg';
  }

  public get recordTooltip() {
    return this.isRecordPaused ? 'Resume recording' : 'Start recording';
  }

  public get hasRecorded() {
    return this.player ? this.player.getDuration() > 0 : false;
  }

  init() {
    this.wavesurfer = WaveSurfer.create({
      container: this.recordWave?.nativeElement!,
      ...this.waveConfig,
    });

    this.player = WaveSurfer.create({
      container: this.playerWave?.nativeElement!,
      ...this.waveConfig,
      progressColor: '#596780',
      waveColor: '#F8F8F8',
    });

    // Initialize the Record plugin
    this.recorder = this.wavesurfer.registerPlugin(
      RecordPlugin.create({
        scrollingWaveform: false,
        renderRecordedAudio: false,
      })
    );

    // Render recorded audio
    this.recorder.on('record-end', (blob) => {
      if (this.cancelled) {
        this.cancelled = false;
        return;
      }
      this.onRecorded.emit({ file: blob as File, progress: 0 });
    });

    this.recorder.on('record-pause', (blob) => {
      this.player.load(URL.createObjectURL(blob));
    });

    this.recorder.on('record-progress', (time) => {
      this.updateProgress(time);
    });

    if (this.autoRecord) {
      this.start();
    }
  }

  updateProgress(time: number) {
    // time will be in milliseconds, convert it to mm:ss format
    const formattedTime = [
      Math.floor((time % 3600000) / 60000), // minutes
      Math.floor((time % 60000) / 1000), // seconds
    ]
      .map((v) => (v < 10 ? '0' + v : v))
      .join(':');
    this.recordedTime = formattedTime;
    this.cdr.detectChanges();
  }

  cancel() {
    this.abort();
    this.onCancel.emit();
  }

  start() {
    if (this.isRecording) {
      this.pauseRecord();
      return;
    }

    if (this.hasRecorded) {
      this.player.stop();
      this.resume();
      return;
    }

    this.recorder
      .startRecording()
      .catch(() =>
        this.toastr.error(
          'Joble is unable to record at this moment, try again later'
        )
      );
  }

  stop() {
    this.recorder.stopRecording();
    this.player.empty();
  }

  abort() {
    this.cancelled = true;
    this.player.empty();
    this.wavesurfer.empty();
    this.recorder.destroy();
  }

  pauseRecord() {
    if (this.isRecording && !this.isRecordPaused)
      this.recorder.pauseRecording();
  }

  resume() {
    if (this.isRecordPaused) this.recorder.resumeRecording();
  }

  playPause() {
    this.player.playPause();
  }
}
