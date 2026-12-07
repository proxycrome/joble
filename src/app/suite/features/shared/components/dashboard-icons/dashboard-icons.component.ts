import { Component, Input } from '@angular/core';
import { IPackageMenu } from '../../models/menu/menu.interface';

@Component({
  selector: 'app-dashboard-icons',
  templateUrl: './dashboard-icons.component.html',
  styleUrls: ['./dashboard-icons.component.scss']
})
export class DashboardIconsComponent {
  @Input() menu:IPackageMenu | undefined;
  @Input() active: string = '';

  DASHBOARD = 'Dashboard';
  JOBTODO = 'JobTodo';
  JOBCALENDAR = 'JobCalendar';
  JOBCHAT = 'JobChat';
  JOBPROJECT = 'JobProject';
  JOBTIME = 'JobTime';
  JOBLOG = 'JobLog';
}
