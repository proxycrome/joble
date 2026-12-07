import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileViewerComponent } from './components/file-viewer/file-viewer.component';
import { FileLayoutComponent } from './components/file-layout/file-layout.component';
import { FilePreviewComponent } from './components/file-preview/file-preview.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { AudioFileComponent } from './components/audio-file/audio-file.component';
import { FileCardComponent } from './components/file-card/file-card.component';
import { FileIconComponent } from './components/file-icon/file-icon.component';
import { AudioPlayerComponent } from '../audio-player/audio-player.component';
import { SliderModule } from '../slider/slider.module';
import { FileUploadPreviewComponent } from './components/file-upload-preview/file-upload-preview.component';
import { ImageFileComponent } from './components/image-file/image-file.component';
import { VideoFileComponent } from './components/video-file/video-file.component';
import { SharedDirectiveModule } from '../../directives/shared-directive.module';
import { SharedPipeModule } from '../../pipes/shared-pipe.module';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';

const components = [
  AudioFileComponent,
  FileViewerComponent,
  FileLayoutComponent,
  FilePreviewComponent,
  FileCardComponent,
  FileIconComponent,
  FileUploadPreviewComponent,
];

@NgModule({
  declarations: components,
  imports: [
    CommonModule,
    NgMaterialModule,
    AudioPlayerComponent,
    SliderModule,
    ImageFileComponent,
    VideoFileComponent,
    SharedDirectiveModule,
    SharedPipeModule,
    PdfViewerModule,
    SvgIconComponent,
  ],
  exports: components,
})
export class FileModule {}
