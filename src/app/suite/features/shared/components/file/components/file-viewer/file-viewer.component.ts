import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';
import { DomSanitizer } from '@angular/platform-browser';
import * as FileSaver from 'file-saver';
import { FileDTO, FileViewerDialogData } from '../../../../models/file';
import { FileType } from '../../../../models/file/file.enums';

@Component({
  selector: 'app-file-viewer',
  templateUrl: './file-viewer.component.html',
  styleUrls: ['./file-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileViewerComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() files: FileDTO[] = [];
  @ViewChild('swiffySlider', { static: false }) swiffySlider =
    new ElementRef<HTMLElement>(document.createElement('div'));
  @ViewChild('previewContainer', { static: false }) previewContainer =
    new ElementRef<HTMLElement>(document.createElement('div'));

  fileApi = environment.chatApi + 'file/';
  file?: FileDTO;
  text?: string;
  fileType?: FileType;
  height: any;
  width: any;
  isLoadingAssets = true;
  selectedIndex = 0;
  FileType = FileType;

  constructor(
    private dialogRef: MatDialogRef<FileViewerComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FileViewerDialogData,
    private readonly renderer: Renderer2,
    private readonly sanitizer: DomSanitizer
  ) {}

  ngAfterViewInit(): void {
    // const rect = this.previewContainer.nativeElement.getBoundingClientRect();
    // this.height = rect.height - 85;
    // this.width = rect.width;
  }

  ngOnInit() {
    this.renderer.addClass(document.documentElement, 'zt-of-y-hidden');
    this.dialogRef.addPanelClass(['fullscreen-dialog', 'dialog-transparent']);
    this.dialogRef.backdropClick().subscribe(() => {
      this.dialogRef.close();
    });

    this.height = window.innerHeight - 85;
    this.width = window.innerWidth;

    this.files = this.data.files;
    this.selectedIndex = this.data.selectedIndex ?? 0;
    this.setFile();
  }

  ngOnDestroy(): void {
    this.renderer.removeClass(document.documentElement, 'zt-of-y-hidden');
  }

  get canShowNav() {
    return this.files.length > 1;
  }

  setFile() {
    this.file = this.files.at(this.selectedIndex || 0);
    this.setFileType(this.file);
  }

  setFileType(file?: FileDTO) {
    if (!file) return;
    if (this.isImage(file)) {
      this.fileType = FileType.Image;
    } else if (this.isAudio(file)) {
      this.fileType = FileType.Audio;
    } else if (this.isVideo(file)) {
      this.fileType = FileType.Video;
    } else if (this.isPDF(file)) {
      this.fileType = FileType.PDF;
    } else if (this.isText(file)) {
      this.text = file.text; // or lazy load text content
      this.fileType = FileType.Text;
    } else {
      this.fileType = FileType.Other;
    }
  }

  getExtname(file: FileDTO) {
    const filename = (file.filename || '').toLowerCase();
    const match = filename.match(/\.[a-zA-Z0-9]+?$/) || [''];
    return match[0];
  }

  isImage(file: FileDTO) {
    const images = ['.jpg', '.jpeg', '.png', '.webp', '.svg'];
    return images.includes(this.getExtname(file));
  }

  isVideo(file: FileDTO) {
    const videos = ['.mp4', '.webm', '.mov', '.avi', '.wmv', '.mkv', '.flv'];
    return videos.includes(this.getExtname(file));
  }

  isAudio(file: FileDTO) {
    const audios = ['.mp3', '.wav', '.ogg'];
    return audios.includes(this.getExtname(file));
  }

  isPDF(file: FileDTO) {
    return this.getExtname(file) === '.pdf';
  }

  isText(file: FileDTO) {
    return this.getExtname(file) === '.txt';
  }

  isOther(file: FileDTO) {
    return (
      !this.isAudio(file) &&
      !this.isImage(file) &&
      !this.isPDF(file) &&
      !this.isVideo(file)
    );
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
  }

  safeUrl(url: string) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  trackByIndex(index: number, file: FileDTO) {
    return `${file.filename}`;
  }

  trackById(index: number, { id }: FileDTO) {
    return `${id}}`;
  }

  zoom(event: any): void {
    event.preventDefault();
    const element: HTMLElement | null = event.currentTarget as any;
    if (!element) {
      return;
    }

    if (element.classList.contains('zoomed')) {
      return this.zoomOut(element);
    }
    const xPos = event.offsetX ?? event.touches[0].pageX ?? 0;
    const yPos = event.offsetY ?? event.touches[0].pageY ?? 0;
    this.zoomIn(element, xPos, yPos);
  }

  zoomIn(element: HTMLElement, x = 0, y = 0) {
    const image = element.querySelector('img');
    if (!image) return;
    const { offsetWidth, offsetHeight } = image;
    const pointX = (x / offsetWidth) * 100;
    const pointY = (y / offsetHeight) * 100;

    element.classList.add('zoomed');
    element.style.backgroundImage = `url(${image?.src})`;
    element.style.backgroundPosition = `${pointX}% ${pointY}%`;
    image.style.opacity = `0`;
  }

  zoomOut(element: HTMLElement) {
    const image = element.querySelector('img');
    if (!image) return;
    element.classList.remove('zoomed');
    element.style.transition = '';
    element.style.backgroundPosition = `50%`;
    element.style.backgroundImage = ``;
    image.style.opacity = `1`;
  }

  downloadFile() {
    const file = this.files[this.selectedIndex];
    FileSaver.saveAs(file.url, file.filename);
  }

  onSlideEnd(index: number) {
    this.selectedIndex = index;
  }

  next() {
    if (this.selectedIndex + 1 >= this.files.length) return;
    ++this.selectedIndex;
    this.setFile();
  }

  prev() {
    if (this.selectedIndex - 1 < 0) return;
    --this.selectedIndex;
    this.setFile();
  }
}
