import {
  Directive,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewContainerRef,
} from '@angular/core';
import {
  ScrollDirection,
  ScrollManager,
} from '../models/scroll/scroll-manager';
import { Subject, takeUntil } from 'rxjs';

@Directive({
  selector: '[appScroll]',
  standalone: true,
})
export class ScrollDirective implements OnInit, OnDestroy {
  @Output() onBottom = new EventEmitter<void>();
  @Output() onTop = new EventEmitter<void>();
  @Output() onScroll = new EventEmitter<number>();
  @Output() onDirectionChanged = new EventEmitter<ScrollDirection>();
  private scrollManager = new ScrollManager();
  private unsubscriber = new Subject<void>();
  private posY = 0;
  private direction: ScrollDirection = ScrollDirection.None;

  constructor(private readonly viewRef: ViewContainerRef) {
    const target = viewRef.element.nativeElement;
    this.scrollManager
      .onScrollToBottom(target)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((isBottom) => {
        if (isBottom) this.onBottom.emit();
      });

    this.scrollManager
      .onScrollToTop(target)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((isTop) => {
        if (isTop) this.onTop.emit();
      });

    this.scrollManager
      .onScroll(target)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((position) => {
        this.onScroll.emit(position);
        if (this.direction !== this.scrollManager.direction) {
          this.onDirectionChanged.emit(this.scrollManager.direction);
        }
        this.direction = this.scrollManager.direction;
      });
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }
}
