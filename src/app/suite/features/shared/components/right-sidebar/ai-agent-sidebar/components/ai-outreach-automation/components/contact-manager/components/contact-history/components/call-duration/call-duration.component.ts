import { Component, Input, OnInit } from '@angular/core';
import moment from 'moment';
import { Call } from 'src/app/suite/features/shared/models/telephony';

@Component({
  selector: 'app-call-duration',
  templateUrl: './call-duration.component.html',
  styleUrls: ['./call-duration.component.scss'],
})
export class CallDurationComponent implements OnInit {
  @Input() call!: Call;
  public duration = '';

  ngOnInit(): void {
    const totalSeconds = moment(this.call.EndTime).diff(
      this.call.StartTime,
      'seconds'
    );
    const hours = Math.floor(totalSeconds / 3600);
    let remainingSeconds = totalSeconds % 3600;
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    this.duration = `${hours ? this.pad(hours) + 'hrs' : ''} ${
      minutes ? this.pad(minutes) + 'mins' : ''
    } ${this.pad(seconds) + 'secs'}`;
  }

  pad(value: number) {
    value = !isNaN(value) ? value : 0;
    return value > 0 && value < 10 ? `0${value}` : `${value}`;
  }
}
