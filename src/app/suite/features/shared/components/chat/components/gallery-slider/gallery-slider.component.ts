import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  Chat,
  ChatMessage,
  FileDto,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { Subject, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as ChatStore from '@store/chat';
import * as ChatMessageStore from '@store/chat-message';
import { FileService } from '../../../../services/file.service';
import { NgClass, NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { SliderModule } from '../../../slider/slider.module';

@Component({
  selector: 'app-gallery-slider',
  standalone: true,
  imports: [NgClass, NgIf, NgFor, NgTemplateOutlet, SliderModule],
  templateUrl: './gallery-slider.component.html',
  styleUrls: ['./gallery-slider.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class GallerySliderComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('gallery', { static: false }) gallery!: ElementRef;

  public chat?: Chat;
  public message?: ChatMessage;
  public media: FileDto[] = [];
  public index = 0;
  public selectedIndex = 0;
  public resizeObserver!: ResizeObserver;
  public thumbNailsToShow: '2' | '3' | '4' | '5' | '6' = '6';
  private readonly unsubscriber = new Subject<void>();

  constructor(
    private readonly activatedRoute: ActivatedRoute,
    private readonly fileService: FileService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    const chatId = this.activatedRoute.snapshot.params['id'];
    const messageId = this.activatedRoute.snapshot.queryParams['messageId'];
    this.index = Number(this.activatedRoute.snapshot.queryParams['index'] ?? 0);
    this.selectedIndex = this.index;

    this.store
      .select(ChatStore.selectChatById(chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => (this.chat = chat));

    if (messageId) {
      this.store
        .select(ChatMessageStore.selectMessageById(messageId))
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((message) => {
          this.message = message;
          const files = message?.files ?? [];
          this.setMedia(files);
        });
    } else {
      this.store
        .select(ChatMessageStore.selectAllMessageFilesByChatId(chatId))
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((files) => {
          this.setMedia(files);
        });
    }

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        let width = entry.contentRect.width;
        if (entry.contentBoxSize) {
          width = entry.contentBoxSize[0].inlineSize;
        }
        this.computeThumbnailsToShow(width);
      }
    });
  }

  ngAfterViewInit(): void {
    this.resizeObserver.observe(this.gallery.nativeElement);
    this.initThumbnails();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  isVideo(file: FileDto) {
    return this.fileService.isVideo(file);
  }

  isImage(file: FileDto) {
    return this.fileService.isImage(file);
  }

  onSlideEnd(index: number) {
    this.index = index;
  }

  trackByIndex(index: number, file: FileDto) {
    return `${index}-${file.filename}`;
  }

  onSelect(index: number) {
    this.index = index;
    this.selectedIndex = index;
  }

  initThumbnails() {
    const gallery = this.gallery.nativeElement as HTMLElement;
    const rect = gallery.getBoundingClientRect();
    this.computeThumbnailsToShow(rect.width);
  }

  computeThumbnailsToShow(width: number) {
    if (width >= 1000) this.thumbNailsToShow = '6';
    else if (width < 1000 && width >= 600) this.thumbNailsToShow = '4';
    else if (width < 600 && width >= 400) this.thumbNailsToShow = '3';
    else this.thumbNailsToShow = '2';
  }

  setMedia(files: FileDto[]) {
    this.media = files.filter((d) => this.isImage(d) || this.isVideo(d));
  }
}
