import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnInit,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { FileDto } from '../../../../../product-packages/features/chat/model/interfaces';
// import WaveSurfer, { WaveSurferOptions } from 'wavesurfer.js';
import { environment } from 'src/environments/environments';
import { PreloadService } from '../../../../services/preload.service';

@Component({
  selector: 'app-audio-file',
  templateUrl: './audio-file.component.html',
  styleUrls: ['./audio-file.component.scss'],
})
export class AudioFileComponent implements OnInit, AfterViewInit {
  @ViewChild('audioContainer', { static: false }) audioContainer!: ElementRef;
  @ViewChild('audio', { static: false }) audio!: ElementRef;
  @Input() file!: FileDto;
  @Input() isMobile = false;
  // wavesurfer!: WaveSurfer;
  showWave = false;

  constructor(private preloadService: PreloadService) {}

  async ngOnInit() {}

  async ngAfterViewInit() {}

  createSurfer(media: HTMLAudioElement) {
    // this.wavesurfer = WaveSurfer.create({
    //   container: this.audioContainer.nativeElement,
    //   waveColor: 'rgb(200, 0, 200)',
    //   progressColor: 'rgb(100, 0, 100)',
    //   backend: 'WebAudio',
    //   mediaControls: false,
    //   media: media,
    //   fillParent: true,
    //   height: 50,
    //   hideScrollbar: true,
    //   autoCenter: true,
    //   normalize: true,
    //   cursorColor: 'rgba(0,0,0,.5)',
    //   autoScroll: false,
    // });
  }
}
