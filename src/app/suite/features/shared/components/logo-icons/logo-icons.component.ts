import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-logo-icons',
  templateUrl: './logo-icons.component.html',
  styleUrls: ['./logo-icons.component.scss']
})
export class LogoIconsComponent {
  @Input() logo: string = 'joble';

  JOBLE = 'joble'
  JOBID = 'id'
  ECHO = 'crm'
  JOBEVENT = 'event'
  JOBFY = 'jobfy'
  JOBPAYS = 'pays'
  CARING_BOSS = 'ems'
  ADMIN_CONSOLE = 'admin'
}
