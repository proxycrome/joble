import { Location } from '@angular/common';
import { Component, EventEmitter, Input, NgZone, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Action, Store } from '@ngrx/store';
import { environment } from 'src/environments/environments';
import * as notificationActions from '@store/notification';
import * as NotificationSelectors from '@store/notification';
import { Observable, Subject, takeUntil } from 'rxjs';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { Actions, ofType } from '@ngrx/effects';
import { NotificationModel } from 'src/app/suite/features/shared/models/others/notification.model';
import { Update } from '@ngrx/entity';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-notification-dialog',
  templateUrl: './notification-dialog.component.html',
  styleUrls: ['./notification-dialog.component.scss']
})
export class NotificationDialogComponent implements OnInit {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  @Input() nextUrl = 'suite/pkg/pane';
  @Output() close = new EventEmitter<any>();
  private unsubscribe$: Subject<void> = new Subject();

  cards = [];
  notificationData!: NotificationModel[];
  noficiation!: Observable<any>;
  pageLoading: boolean = false;
  unreadNotificationCount$!: Observable<number>;

  // cards = [
  //   { cardType: 'file'},.
  //   { cardType: 'accessRequest'},
  //   { cardType: 'comment'},
  // ]

  constructor(private location: Location,
    private dailog: MatDialog,
    private store$: Store,
    private ngZone: NgZone,
    private notification$: NotifierService,
    private action$: Actions,
    private toastr$: ToastrService,
  ) {

    this.store$.select(NotificationSelectors.selectUnreadNotifications).subscribe(notificationData => {
      this.notificationData = notificationData;
    })
    this.unreadNotificationCount$ = this.store$.select(NotificationSelectors.selectUnreadNotificationsCount);

    // this.getNotifications()

    // this.noficiation = this.action$.pipe(ofType(notificationActions.fetchNotificationsSuccess));

    // this.noficiation.subscribe({
    //   next: (res: any) =>{
    //     if(res){
    //       let updateList: any = []
    //       res.result.items.map((item: any) =>{
    //         let updater: Update<NotificationModel> = {
    //           id: item.NotificationId,
    //           changes: {
    //             Disappear: item.Disappear,
    //             IsRead: item.IsRead,
    //             Notification: item.Notification,
    //             UserProfile: null,
    //             UserProfileId: item.UserProfileId,
    //             notifications: [item.Notification],
    //             NotificationId: item.NotificationId
    //           }
    //         }
    //         updateList.unshift(updater)
    //       })
    //       this.notificationData = null

    //       // this.ngZone.run(() => this.notificationData = res.result.items.filter((e:any) => e.IsRead == false));
    //       this.store$.dispatch(notificationActions.updateNotifications({updates: updateList}))
    //     }
    //   }
    // })
  }

  ngOnInit(): void {
    this.store$.dispatch(notificationActions.loadNotifications());
  }

  getNotifications() {
    // this.pageLoading = true
    // // this.notificationData = []
    // this.store$.select(notificationActions.selectAllNotifications)
    // .subscribe(
    //   (push: any) => { this.notificationData = push.filter((e:any) => e.IsRead == false); this.pageLoading = false })
    // this.notificationData.sort((a: { Notification: { CreatedAt: string | number | Date; }; }, b: { Notification: { CreatedAt: string | number | Date; }; }) => {
    //   const dateA = new Date(a.Notification.CreatedAt).getTime();
    //   const dateB = new Date(b.Notification.CreatedAt).getTime();
    //   return dateB - dateA;
    // });
  }

  goBack() {
    this.location.back();
  }

  closeDialog() {
    this.dailog.closeAll();
  }

  closePop() {
    this.close.emit()
  }

  clearAll() {
    this.notification$.markAllNofications().subscribe({
      next: res => {
        this.toastr$.success(res.ResponseMessage, 'Success')
        this.store$.dispatch(notificationActions.loadNotifications());
      }
    })
  }

  // markAll() {
  //   this.notificationData.map((data: any) => {
  //     this.notification$.markNofications(data.NotificationId)
  //       .pipe(takeUntil(this.unsubscribe$))
  //       .subscribe({
  //         next: res => {
  //           if (res['ResponseMessage'] == '200') {
  //             this.store$.dispatch(notificationActions.fetchNotifications())
  //           }
  //         }
  //       })
  //   })
  // }

  // markOne(card: any) {
  //   // this.notification$.markNofications(card.NotificationId)
  //   //   .pipe(takeUntil(this.unsubscribe$))
  //   //   .subscribe({
  //   //     next: res => {
  //   //       if (res['ResponseCode'] == '200') {
  //   //         this.toastr$.success(res['ResponseMessage'], 'Success')
  //   //         this.notificationData = []
  //   //         let updater: Update<NotificationModel> = {
  //   //           id: card.NotificationId,
  //   //           changes: {
  //   //             Disappear: false,
  //   //             IsRead: true,
  //   //             Notification: card.Notification,
  //   //             UserProfile: null,
  //   //             UserProfileId: card.UserProfileId,
  //   //             notifications: [card.Notification],
  //   //             NotificationId: card.NotificationId
  //   //           }
  //   //         }
  //   //         this.store$.dispatch(notificationActions.updateOneNotification({ update: updater }))
  //   //           this.store$.dispatch(notificationActions.fetchNotifications())
  //   //           // this.getNotifications()
  //   //         }s
  //   //       }
  //   //     })
  // }

  markOne(notificationId: string) {
    console.log(notificationId);
    this.store$.dispatch(notificationActions.markAsRead({ notificationId }));
  }
}
