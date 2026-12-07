import { Component, Input, OnInit } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { fetchChatFiles } from '@store/chat-file.store';
import { selectMessagesWithFilesByChatId } from '@store/chat-message';
import {
  ChatMessage,
  FileDto,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { FileService } from '../../../../services/file.service';
import { ChatMessageComponent } from '../chat-message/chat-message.component';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from '../../../../constants/chat';

@Component({
  selector: 'app-chat-files',
  standalone: true,
  imports: [NgFor, NgIf, AsyncPipe, ChatMessageComponent],
  templateUrl: './chat-files.component.html',
  styleUrls: ['./chat-files.component.scss'],
})
export class ChatFilesComponent implements OnInit {
  @Input({ required: true }) chatId!: string;
  public messages$!: Observable<ChatMessage[]>;

  constructor(
    private readonly fileService: FileService,
    private readonly router: Router,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.messages$ = this.store.select(
      selectMessagesWithFilesByChatId(this.chatId)
    );
    this.store.dispatch(fetchChatFiles({ chatId: this.chatId }));
  }

  isImage(file: FileDto) {
    return this.fileService.isImage(file);
  }

  isVideo(file: FileDto) {
    return this.fileService.isVideo(file);
  }

  isOther(file: FileDto) {
    return !this.isImage(file) && !this.isVideo(file);
  }

  transformMessage(message: ChatMessage, file: FileDto) {
    return { ...message, files: [file] };
  }

  viewFile(message: ChatMessage) {
    this.router.navigateByUrl(`${CHAT_BASE_URL}/${message.chatId}/gallery`);
  }

  trackByFile(index: number, file: FileDto) {
    return `${file.filename}_${index}`;
  }

  trackByMessage(index: number, message: ChatMessage) {
    return `${message.id}`;
  }
}
