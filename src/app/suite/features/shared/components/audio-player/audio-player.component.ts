import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { environment } from 'src/environments/environments';
import { BounceLoadingComponent } from '../bounce-loading/bounce-loading.component';
import { AudioPlayerService } from './audio-player.service';

@Component({
  selector: 'app-audio-player',
  standalone: true,
  imports: [CommonModule, BounceLoadingComponent],
  templateUrl: './audio-player.component.html',
  styleUrls: ['./audio-player.component.scss'],
})
export class AudioPlayerComponent implements OnInit, OnChanges, OnDestroy {
  @Input() autoPlay = false;
  @Input() src?: string;
  @Input() showProgress = true;
  @Input() type = 'audio/wav';
  @Output() stateChange = new EventEmitter<number>();

  iconBaseUrl = environment.assetsIconsBaseUrl;
  isLoading = false;
  player!: HTMLAudioElement;
  progress = 0;

  constructor(
    private audioService: AudioPlayerService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (typeof this.src !== 'string') this.src = `${this.src}`;

    this.player = new Audio();

    this.player.onloadeddata = () => {
      this.isLoading = false;
      this.cdRef.detectChanges();
    };

    this.player.addEventListener('timeupdate', () => {
      const currentTime = this.player.currentTime;
      const duration = this.player.duration;
      this.progress = (currentTime / duration) * 100;
      this.cdRef.detectChanges();
    });

    this.player.addEventListener('ended', () => {
      this.stateChange.emit(0);
      this.cdRef.detectChanges();
    });

    this.player.addEventListener('playing', () => {
      this.stateChange.emit(1);
      this.cdRef.detectChanges();
    });

    if (this.autoPlay && this.src) {
      this.play();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    const src = changes['src'];

    if (src && src.currentValue !== src.previousValue) {
      if (this.player && this.player.src) {
        this.player.src = src.currentValue;
        this.isLoading = true;
      }
    }
  }

  ngOnDestroy(): void {
    this.player.pause();
  }

  get isPlaying() {
    return !this.player.paused;
  }

  play() {
    if (this.isLoading) return;
    if (!this.player.src && this.src) {
      this.player.src = this.src;
      this.isLoading = true;
    }

    this.audioService.play(this.player);
  }

  seek(event: any) {
    const element: any = event.currentTarget;
    const { width } = element.getBoundingClientRect();
    const { offsetX } = event;
    const progress = offsetX / width;
    const duration = this.player.duration || 0;
    this.player.currentTime = progress * duration;
    this.progress = progress * 100;
  }
}
