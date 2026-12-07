import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { environment } from 'src/environments/environments';
import * as notificationActions from '@store/notification';
import * as moment from 'moment';

@Component({
  selector: 'app-main-notification-page',
  templateUrl: './main-notification-page.component.html',
  styleUrls: ['./main-notification-page.component.scss']
})
export class MainNotificationPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  cards = [
    { cardType: 'comment'},
    { cardType: 'accessRequest'},
    { cardType: 'file'},
  ]
  notificationData: any;

  dates: any = {
    'Today': [],
    'Yesterday': [],
    'Older': [],
  }

  constructor(
    private location: Location,
    private store$: Store,
    ) {
    this.store$.select(notificationActions.selectAllNotifications)
    .subscribe((push: any) => { this.notificationData = push; this.setupNotification() })
  }

  setupNotification(){
    this.dates = {
      'Today': [],
      'Yesterday': [],
      'Older': [],
    }
    this.notificationData.forEach((noti: any) => {
      let day = this.checkTime(noti.Notification.CreatedAt)
      if(day) this.dates[day].push(noti)
    });
  }

  checkTime(time: any){
    let tod = new Date().setUTCHours(0,0,0,0);
    let yes = moment(new Date().setUTCHours(0,0,0,0)).subtract(1, 'day')
    if(time){
      if(moment(time).isSameOrAfter(tod)){
        return 'Today'
      }else if(moment(time).isBefore(tod) && moment(time).isAfter(yes)){
        return 'Yesterday'
      }else{
        return 'Older'
      }
    }else return 'Older'
  }

  goBack() {
    this.location.back();
  }
}
