import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  ChatCall,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { environment } from 'src/environments/environments';
import { MeetingService } from '../../../services/meeting.service';
import { CallFrameComponent } from '../call-frame/call-frame.component';
import { CallService } from '../services/call.service';

@Component({
  selector: 'app-call-dialog',
  standalone: true,
  imports: [CommonModule, CallFrameComponent, DragDropModule],
  templateUrl: './call-dialog.component.html',
  styleUrls: ['./call-dialog.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CallDialogComponent {
  options: any;
  api: any;
  isProcessing = true;
  status = 'Calling';
  user!: ChatUser;
  callData: ChatCall | null = null;
  showCall = false;
  dragPosition = { x: 0, y: 0 };
  width = 320; //395;
  height = 280; //320;
  isDetached = false;
  isExpanded = false;
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    protected meetingService: MeetingService,
    protected activatedRoute: ActivatedRoute,
    protected callService: CallService
  ) {}

  ngOnInit(): void {
    this.user = this.chatSocketService.user;
    this.chatSocketService.showReceiverCallModal
      .pipe(takeUntil(this.unsubscriber))
      .subscribe({
        next: (showCall) => {
          this.showCall = showCall;

          if (!showCall) {
            this.callService.isDetached$.next(false);
            this.callService.closeCallWindow();
          }
        },
      });

    this.chatSocketService.callData$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe({
        next: (callData) => (this.callData = callData),
      });

    this.callService.isDetached$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((detached) => {
        this.isDetached = detached;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get title() {
    if (!this.callData) return '';
    return this.callService.getTitle(this.callData);
  }

  openCallInNewWindow() {
    this.callService.isDetached$.next(true);
  }

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
    this.dragPosition = { x: 0, y: 0 };
  }

  frameLoaded(iframe: HTMLIFrameElement | null) {}
}
