import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as UserActions from '@store/user.store';
import * as AuthActions from '@store/auth.store';
import * as TodoActions from '@store/todo.store';
import * as NotificationActions from '@store/notification';
import { Observable, Subject, takeUntil } from 'rxjs';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NotificationModel } from 'src/app/suite/features/shared/models/others/notification.model';
import { Update } from '@ngrx/entity';

interface notificationModel {
  profilePic: string;
  name: string;
  message: string;
  timeDiff: string;
  chat?: string;
}

@Component({
  selector: 'app-dialog-card',
  templateUrl: './dialog-card.component.html',
  styleUrls: ['./dialog-card.component.scss'],
})
export class DialogCardComponent {
  @Input() data: any;
  @Input() cardType: any;
  private unsubscribe: Subject<void> = new Subject();

  TODO = 'Todo';
  MEETING = 'Calender';
  CHAT = 'Chat';
  COMMENT = 'Comment';

  @Output() mark = new EventEmitter<any>();
  replying = false;

  cardTypes = ['comment', 'accessRquest', 'file'];

  // tenants$: Observable<any>;
  // searchResults$: Observable<any>;
  allUsers: any = [];
  // nofifUser: any;
  // image: string = '';
  notificationData!: notificationModel;

  constructor(
    private store$: Store,
    private actions: Actions,
    private todo$: TodoService,
    private router: Router,
    private toastr$: ToastrService
  ) {}

  ngOnInit(): void {
    let dat = JSON.stringify(this.data);
    this.setNotificationData(JSON.parse(dat));
  }

  setNotificationData(dat: any) {
    let comment = { msg: '', chat: '' };
    if (dat?.Notification.Event == 'Comment') {
      comment.msg =
        dat.Notification?.CreatedByProfileDetails?.FirstName +
        ' sent you a message';
      comment.chat = dat.Notification?.Message.split('-')[0].trim();
    }
    this.notificationData = {
      message:
        dat.Notification?.Event == 'Comment'
          ? comment.msg
          : dat.Notification.Message,
      profilePic: dat.Notification?.CreatedByProfileDetails?.ProfileUrl,
      name:
        dat.Notification.CreatedByProfileDetails?.FirstName +
        ' ' +
        dat.Notification.CreatedByProfileDetails?.LastName,
      timeDiff: dat.Notification.CreatedAt,
      chat: dat.Notification.Event == 'Comment' ? comment.chat : '',
    };
  }

  ngOnChanges(simple: SimpleChanges): void {
    let dat = JSON.stringify(simple['data'].currentValue);
    this.setNotificationData(JSON.parse(dat));
  }

  // getUser(userId: string) {
  //   if (userId) {
  //     let user = this.allUsers.find((el: any) => el.Id == userId)
  //     // return user ? user.FirstName + ' ' + user.LastName : 'Admin'
  //     this.nofifUser = user
  //   } return ''
  // }

  read() {
    let updatedNotification: Update<NotificationModel> = {
      id: this.data.Id,
      changes: {
        IsRead: true,
      },
    };

    this.store$.dispatch(
      NotificationActions.updateNotification({ update: updatedNotification })
    );
    this.mark.emit();
    this.goto();
  }

  goto() {
    if (this.cardType == 'Todo') {
      this.store$
        .select(TodoActions.selectTodoById(this.data.Notification.EventId))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((res) => {
          if (res) {
            this.todo$.updateTodoDetailCtrl(true);
            this.todo$.updateTodoDetailList({
              selectedId: res.Id,
              list: [res],
            });
            this.router.navigate(['/suite/pkg/project/todo-dashboard']);
          } else {
            this.toastr$.error('Todo not found', 'Error');
          }
        });
    } else if (this.cardType == 'Calender') {
      this.router.navigate(['/suite/pkg/calendar'], {
        queryParams: { activeTab: 'calendar' },
      });
    }

    // this.mark.emit()
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }
}
