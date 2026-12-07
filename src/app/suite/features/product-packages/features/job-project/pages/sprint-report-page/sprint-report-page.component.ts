import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription, Subject, takeUntil } from 'rxjs';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { SprintModel, SprintReportModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { environment } from 'src/environments/environments';
import * as SprintReportActions from '@store/sprint-report.store';
import { Actions, ofType } from '@ngrx/effects';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import * as SprintActions from '@store/sprint.store';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-sprint-report-page',
  templateUrl: './sprint-report-page.component.html',
  styleUrls: ['./sprint-report-page.component.scss']
})
export class SprintReportPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  subscriptions: Subscription = new Subscription();

  private unsubscribe: Subject<void> = new Subject();
  titleName: string = "Sprint";

  sprint: SprintReportModel = new SprintReportModel();
  todos: TodoModel[] = [];
  todo: TodoModel = new TodoModel();

  sprintId: any = ''

  isLoading = false;

  projectAvatars: IAvatar[] = [];

  sampleAnalyticsData = {
    OverDueTodos: {
        January: "20%",
        February: "40%",
        March: "50%",
        April: "20%",
        May: "60%",
        June: "70%",
        July: "40%",
        August: "70%",
        September: "20%",
        November: "10%",
        December: "5%"
    },
    ComletedTodos: {
        January: "10%",
        February: "20%",
        March: "30%",
        April: "10%",
        May: "40%",
        June: "50%",
        July: "40%",
        August: "70%",
        September: "80%",
        November: "100%",
        December: "90%"
    },
}

  constructor(
    private store$: Store, 
    private router: Router, 
    private route: ActivatedRoute, 
    private notifier: NotifierService,
    private toastr: ToastrService,
    private dialog: MatDialog,
    private actions: Actions,
    private location: Location) {
      this.sprintId = this.route.snapshot.params['id'];

       console.log(this.sprintId);
      
      if (this.sprintId)
        this.store$.dispatch(SprintReportActions.fetchSprintReportsBySprintId({ sprintId: this.sprintId }))

        this.actions.pipe(ofType(SprintReportActions.fetchSprintReportsBySprintIdSuccess))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe(({result}) => {
          this.sprint = result; 
           console.log(result);

          if (this.sprint && this.sprint.TeamMembers.length) {
              let newMembers = this.sprint.TeamMembers.map((data: any) => ({ image: '', id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));
              this.projectAvatars = [...newMembers]
          }
        });

        this.actions.pipe(ofType(SprintReportActions.fetchSprintReportsBySprintIdFailure))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe(({err}) => {
          this.toastr.error(err.error.ResponseMessage, 'Failed to Load')
        });

        this.notifier.$isLoading.pipe(takeUntil(this.unsubscribe)).subscribe(loading => this.isLoading = loading );
    }
  
  goBack() {
    this.location.back();
  }

  // onDelete(val: any) {
  //   if (val)
  //     this.store$.dispatch(SprintReportActions.removeSprintReport({ id: val}))
  // }
  
  onEdit(val: any) {}

  showDowloadOptions = false;
  showSendOptions = false;
  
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

  confirmationDialog(question: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: 'Complete Sprint' }
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
       console.log(result);
      if (result && result['key'] == "Complete Sprint") {
        this.store$.dispatch(SprintActions.updateSprintStatus({ sprintId: this.sprintId, status: 'Active' }));

        this.listenForCompletion();
      }
    })
  }

  listenForCompletion() {
    this.subscriptions.add(
      this.actions.pipe(ofType(SprintActions.updateSprintStatusSuccess))
      .subscribe(data => { 
        this.toastr.info('Sprint Reopened Successfully', 'Reopened')
        setTimeout(() => {
          this.router.navigate(['/suite/pkg/project/report/all']) 
        }, 500);
      }))

    this.subscriptions.add(
      this.actions.pipe(ofType(SprintActions.updateSprintStatusFailure))
      .subscribe(data => { this.toastr.error('Sprint not completed', 'Action Failed'); }))
  }
    
  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.subscriptions.unsubscribe();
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
    var rows = document.querySelectorAll("#print_table tr");
    for (var i = 0; i < rows.length; i++) {
      var row = [], cols: any = rows[i].querySelectorAll("#print_table td, #print_table th");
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

    section.two .left, section.two .right {
      display: grid;
      gap: 20px;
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
    win?.document.write('<title>Sprint Report</title>');   // <title> FOR PDF HEADER.
    win?.document.write(style);          // ADD STYLE INSIDE THE HEAD TAG.
    win?.document.write('</head>');
    win?.document.write('<body>');
    win?.document.write(sTable || '');         // THE TABLE CONTENTS INSIDE THE BODY TAG.
    win?.document.write('</body></html>');

    win?.document.close(); 	// CLOSE THE CURRENT WINDOW.

    win?.print();    // PRINT THE CONTENTS.
  }

}

