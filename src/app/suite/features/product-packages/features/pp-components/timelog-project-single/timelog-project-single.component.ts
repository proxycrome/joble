import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import * as TeamMemberActions from '@store/team-member.store';
import { selectCurrentUser } from '@store/auth.store';
import { Subject, fromEvent, pipe } from 'rxjs';
import { debounceTime, distinctUntilChanged, take, takeUntil } from 'rxjs/operators';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { TimeSheet } from 'src/app/suite/features/shared/models/project/timesheet.model';
import { environment } from 'src/environments/environments';
import { AddTimesheetPageComponent } from '../../job-project/pages/add-timesheet-page/add-timesheet-page.component';

@Component({
  selector: 'timelog-project-single',
  templateUrl: './timelog-project-single.component.html',
  styleUrls: ['./timelog-project-single.component.scss']
})
export class TimelogProjectSingleComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  Status = "Active";
  showDowloadOptions = false;

  @Input() allTimesheetEntries: TimeSheet[] = []
  @Input() project: ProjectModel = new ProjectModel;
  @Input() calculatedTime: number = 0;

  @Input() pageNumber = 1;
  @Input() pageSize = 10;
  @Input() totalSize = 0;

  @Input() isMember: boolean = false;

  @Output() graphDateRange = new EventEmitter()
  @Output() getNewPage = new EventEmitter()
  @Output() requestEdit = new EventEmitter()
  @Output() requestDelete = new EventEmitter()
  @Output() recordedHrs = new EventEmitter()
  @Output() exportTodoIdsSelection = new EventEmitter()
  @Output() requestMultipleArchive = new EventEmitter()
  @Output() requestMultipleUnarchive = new EventEmitter()
  @Output() toggleIsBillable = new EventEmitter()
  @Output() toggleLock = new EventEmitter()
  @Output() toggleMultipleLocks = new EventEmitter()
  role: any;
  formatedTime = new Date();

  newTime: any;
  teamMembers: any;

  constructor(private dialog: MatDialog, private store: Store) {
    this.getTeamMembers()
    this.store.select(selectCurrentUser).pipe(takeUntil(this.unsubscribe$))
      .subscribe((user) => this.role = user?.UserType)
  }

  ngOnChanges(simpleChanges: SimpleChanges): void{
    if(simpleChanges['isMember'].currentValue){
      this.isMember = simpleChanges['isMember'].currentValue
    }
  }

  onDelete(id: string) {
    this.requestDelete.emit(id)
  }
  onEdit(id: any) {
    this.requestEdit.emit(id)
  }

  updatePageNumber(num: Number) {
    this.getNewPage.emit(num)
  }

  selectedTodoIds: string[] = [];


  toggleSelect(projectId: string) {
    if (!this.selectedTodoIds.includes(projectId))
      this.selectedTodoIds.push(projectId)
    else this.selectedTodoIds = this.selectedTodoIds.filter(id => id != projectId)

    this.exportTodoIdsSelection.emit(this.selectedTodoIds)
  }

  toggleSelectAll() {
    if (this.selectedTodoIds.length)
      this.selectedTodoIds = [];
    else
      this.selectedTodoIds = this.allTimesheetEntries.map(entry => entry.Id);

    this.exportTodoIdsSelection.emit(this.selectedTodoIds)
  }

  getRegisteredHrs(el: Date, initialHrs: string, todoId: string) {
    let time = el.getHours() + ':' + el.getMinutes() + ':' + el.getSeconds()
    this.recordedHrs.emit({ updatedTime: time, intialTime: initialHrs, todoId })
  }

  reportAction(key: string, format: string) {
    if (key == 'download' && format == 'CSV') {
      this.exportTableToCSV('sprint-report.csv');
    }
    else if (key == 'download' && format == 'PDF') {
      this.createPDF();
    }
    else if (key == 'send' && format == 'CSV') {

    }
    else if (key == 'send' && format == 'PDF') {

    }
  }

  // Download as CSV
  downloadCSV(csv: any, filename: any) {
    var csvFile;
    var downloadLink;
    // CSV file
    csvFile = new Blob([csv], { type: "text/csv" });
    // Download link
    downloadLink = document.createElement("a");
    // File name
    downloadLink.download = filename;
    // Create a link to the file
    downloadLink.href = window.URL.createObjectURL(csvFile);
    // Hide download link
    downloadLink.style.display = "none";
    // Add the link to DOM
    document.body.appendChild(downloadLink);
    // Click download link
    downloadLink.click();
  }
  exportTableToCSV(filename: any) {
    var csv = [];
    var rows = document.querySelectorAll("#export-table tr");
    for (var i = 0; i < rows.length; i++) {
      var row = [], cols: any = rows[i].querySelectorAll("#export-table td, #export-table th");
      for (var j = 0; j < cols.length; j++)
        row.push(cols[j].innerText);
      csv.push(row.join(","));
    }
    // Download CSV file
    this.downloadCSV(csv.join("\n"), filename);
  }
  createPDF() {
    var sTable = document.getElementById('print_table_02')?.innerHTML;
    var style = "<style>";
    // style = style + "table {width: 100%;font: 17px Calibri;}";
    // style = style + "table, th, td {border: solid 1px #DDD; border-collapse: collapse;";
    // style = style + "padding: 2px 3px;text-align: center;}";
    style = style + `
      
      section.one div {
        border-bottom: 1.5px solid #80C5FE;
        padding-bottom: 6px;
        padding-top: 10px;
        margin-bottom: 40px;
        font-size: 22px;
        font-weight: 600;
      }
        section.two {
        font-size: 16px;
        margin-bottom: 40px;
      }
        section.two > div {
        display: flex;
        justify-content: space-between;
      }
        section.two .value {
        color: #303030;
        margin-top: 5px
      }
        section.two .key {
        font-weight: 600;
      }
        section.two .value .file {
        display: flex;
        gap: 15px;
        align-items: center;
        max-width: 320px;
        flex-wrap: wrap;
      }

      .single-file {
        text-align: center;
      }
        .single-file img {
        max-height: 25px;
      }
        .single-file .file-name  {
        font-size: 10px;
      }
        .export-table-title {
        display: flex;
        justify-content: space-between;
      }
        .export-table-title div:first-child {
        font-size: 18px;
        font-weight: 400;
      }
        section.two .single-file {
        box-shadow: 0px 2px 10px 0px #07C0EA1A, 0px 4px 4px 0px #0000000D;
        padding: 8px;
        border: 1px solid #eeeeee69;
        border-radius: 10px;
      }
        section.three {
        border: 1.5px solid #80C5FE;
      }
        
      .export-table-wrap .export-table-title {
        background-color: #CCE8FF !important;
        background: #CCE8FF !important;
        padding: 15px 20px;
        font-size: 16px;
        text-transform: capitalize;
      }
        
      .export-table-wrap .export-table  table {
        width: 100%;
        text-align: left;
        padding: 20px;
      }
        .export-table-wrap .export-table thead tr {
        font-size: 16px;
        height: 40px;
      }
        .export-table-wrap .export-table tbody tr {
        font-size: 14px;
        height: 40px;
        color: #303030;
      }

      .make-grey {
        color: #303030
      }
  
      .zt-fw-600 { font-weight: 600; }
  
      .zt-fs-12 { font-size: 12px; }
        @media print {
        .export-table-wrap .export-table-title {
            background-color: #CCE8FF !important;
            print-color-adjust: exact; 
        }
      }
        @media print {
        body {
          -webkit-print-color-adjust: exact;
          line-height: 1.5;
          font-weight: 300;
          font-family: Roboto, "Helvetica Neue", sans-serif;
        }
      }
    
    `;
    style = style + "</style>";
    // CREATE A WINDOW OBJECT.
    var win = window.open('', '', 'height=700,width=700');
    win?.document.write('<html><head>');
    win?.document.write('<title>Timesheet Detailed Report</title>');   // <title> FOR PDF HEADER.
    win?.document.write(style);   // ADD STYLE INSIDE THE HEAD TAG.
    win?.document.write('</head>');
    win?.document.write('<body>');
    win?.document.write(sTable || '');   // THE TABLE CONTENTS INSIDE THE BODY TAG.
    win?.document.write('</body></html>');
    win?.document.close(); 	// CLOSE THE CURRENT WINDOW.
    win?.print();    // PRINT THE CONTENTS.
  }

  addEntry() {
    let dialogConfig = new MatDialogConfig()
    // dialogConfig.width = '30vw'
    dialogConfig.maxHeight = '90vh'
    dialogConfig.data = { project: this.project }
    this.dialog.open(AddTimesheetPageComponent, dialogConfig)
      .afterClosed().subscribe(res => {
        this.getNewPage.emit(this.pageNumber)
      })
  }

  timeToHours(timeString: string | undefined) {
    if (timeString) {
      // Split the time string into hours, minutes, and seconds
      const [hours, minutes, seconds] = timeString.split(':').map(Number);

      // Convert everything to hours
      return (hours + minutes / 60 + seconds / 3600).toFixed();
    }else return 0
  }

  formatDate(val: string) {
    let tempTime = val.split(":");
    let dt = new Date();
    dt.setHours(parseInt(tempTime[0]));
    dt.setMinutes(parseInt(tempTime[1]));
    dt.setSeconds(parseInt(tempTime[2]));
    this.formatedTime = dt;
  }

  getTeamMembers() {
    this.store.select(TeamMemberActions.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        if (result.length) {
          let res = Object.assign([], result)
          this.teamMembers = res.map((teamMember: any) => (
            { 
              name: `${teamMember.FirstName} ${teamMember.LastName}`, 
              id: teamMember.Id, 
              img: teamMember.ProfilePictureUrl, 
              avatarText: `${teamMember.FirstName.slice(0, 1)}${teamMember.LastName.slice(0, 1)}`}
          ));
        }
      })
  }

  getCreator(val: string | undefined | null){
    if(val){
      return this.teamMembers.find((id: any) => id.id == val)
    } return null
  }
}
