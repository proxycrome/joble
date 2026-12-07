import { Component, Input, OnInit } from '@angular/core';
import { ChatSocketService } from '../../../../../product-packages/features/chat/services/chat.socket.service';
import { FileViewerComponent } from '../file-viewer/file-viewer.component';
import { FileDto } from '../../../../../product-packages/features/chat/model/interfaces';
import { MatDialog } from '@angular/material/dialog';
import { ColorUtil } from 'src/app/utils/color.util';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from '../../../../constants/chat';
import { ChatService } from '../../../../services/chat.service';

@Component({
  selector: 'app-file-layout',
  templateUrl: './file-layout.component.html',
  styleUrls: ['./file-layout.component.scss'],
})
export class FileLayoutComponent implements OnInit {
  @Input() chatId!: string;
  @Input() messageId!: string;
  @Input() files: FileDto[] = [];
  @Input() color = '#333333';
  @Input() isMobile = false;
  lightColor = `${this.color}75`;
  gridLayout = 'auto';
  maxItemCount = 2;

  media: FileDto[] = [];
  others: FileDto[] = [];

  constructor(
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.media = this.files.filter((d) => this.isImage(d) || this.isVideo(d));
    this.others = this.files.filter(
      (d) => !this.isImage(d) && !this.isVideo(d)
    );
    const fileCount = this.media.length;
    this.lightColor = `${this.color}75`;
    this.gridLayout = fileCount <= 3 ? 'auto '.repeat(fileCount) : 'auto auto';
  }

  openFileViewer(file: FileDto) {
    const index = this.media.findIndex((d) => d.url === file.url);
    // this.chatService.saveScrollPoint.next();
    this.router.navigate([CHAT_BASE_URL, this.chatId], {
      queryParams: { tab: 'gallery', messageId: this.messageId, index },
    });
  }

  downloadFile(file: FileDto) {
    this.chatSocketService.downloadFile(file);
  }

  isVideo(file: FileDto) {
    return file?.type.includes('video');
  }

  isAudio(file: FileDto) {
    return file?.type.includes('audio');
  }

  isImage(file: FileDto) {
    return file?.type.includes('image');
  }

  get isSingle() {
    return this.media.length === 1;
  }

  get isSingleOrDouble() {
    return this.media.length <= 2;
  }

  showBG(file: any) {
    return this.isVideo(file) || this.isImage(file);
  }

  getBG(file: any) {
    return this.showBG(file) ? `rgba(0,0,0,0.15)` : 'transparent';
  }

  getBorderColor(file: any) {
    return this.showBG(file)
      ? ColorUtil.getDarkenedColor(this.color, 75)
      : 'transparent';
  }

  get remainderCount() {
    return this.media.length - this.maxItemCount - 1;
  }

  get showMoreCount() {
    return this.remainderCount > 0;
  }
}
