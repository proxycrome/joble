import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-new-meeting-event',
  templateUrl: './new-meeting-event.component.html',
  styleUrls: ['./new-meeting-event.component.scss'],
})
export class NewMeetingEventComponent {
  @Input() event!: any;
}
