import { Component, OnInit } from '@angular/core';
import moment from 'moment';
import { TwilioService } from 'src/app/suite/features/shared/services/twilio.service';

@Component({
  selector: 'app-call-timer',
  templateUrl: './call-timer.component.html',
  styleUrls: ['./call-timer.component.scss'],
})
export class CallTimerComponent implements OnInit {
  private durationInterval: any;
  public duration = '00:00';

  constructor(private readonly twilioService: TwilioService) {}

  ngOnInit(): void {
    this.twilioService.callStartTime.subscribe((start) => {
      if (start) {
        this.startDuration(start);
        return;
      }
      clearInterval(this.durationInterval);
    });
  }

  startDuration(start: Date) {
    this.durationInterval = setInterval(() => {
      const hours = moment().diff(start, 'hours');
      const minutes = moment().diff(start, 'minutes');
      const seconds = moment().diff(start, 'seconds');
      const date = moment()
        .startOf('day')
        .set('hours', hours)
        .set('minutes', minutes)
        .set('seconds', seconds);

      if (hours) {
        this.duration = date.format('hh:mm:ss');
        return;
      }
      this.duration = date.format('mm:ss');
    }, 1000);
  }
}
