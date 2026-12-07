import { Component, Input, SimpleChanges } from '@angular/core';
import { TimeSheet } from 'src/app/suite/features/shared/models/project/timesheet.model';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'timelog-project-all',
  templateUrl: './timelog-project-all.component.html',
  styleUrls: ['./timelog-project-all.component.scss']
})
export class TimelogProjectAllComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  Status = "Active";

  // @Input() allTimesheetEntries: TimeSheet[] = []
  @Input() allTimesheetEntries: any[] = []

  onDelete(evt: any) {

  }
  onEdit(evt: any) {

  }

  updatePageNumber(evt: any) {

  }

  @Input() selectdProject = false;

  toggleSelect() {
    this.selectdProject = !this.selectdProject;
  }

  toggleSelectAll() {
    this.selectdProject = !this.selectdProject;
  }

  ngOnChange(simplechanges: SimpleChanges): void{
    console.log(simplechanges);
    
    if(simplechanges['allTimesheetEntries'].currentValue){
      this.allTimesheetEntries = simplechanges['allTimesheetEntries'].currentValue
    }
  }
}
