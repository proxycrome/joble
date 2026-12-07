import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import * as ProjectActions from '@store/project.store';
import * as SprintActions from '@store/sprint.store';
import { Observable } from 'rxjs/internal/Observable';
import { takeUntil } from 'rxjs/internal/operators/takeUntil';
import { Subject } from 'rxjs/internal/Subject';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { NewTodoComponent } from '../new-todo/new-todo.component';
import * as moment from 'moment';

@Component({
  selector: 'app-add-todo-two-page',
  templateUrl: './add-todo-two-page.component.html',
  styleUrls: ['./add-todo-two-page.component.scss']
})
export class AddTodoTwoPageComponent {
  projects: any[] = [];
  sprints: any[] = [];
  private unsubscribe: Subject<void> = new Subject();

  selectedSprint: any = {};
  errormsg: string = '';
  selectedProject: any;
  allProjects!: ProjectModel[];
  allSprints!: any[];

  constructor(
    private store$: Store, 
    private actions$: Actions, 
    private router: Router, 
    private toastr: ToastrService,
    private _ui: UiStateService,
    private actions: Actions,
    private location: Location,
    private dialog: MatDialog,
  ) {
    setTimeout(() => {
      this._ui.toggleBackdropVisibility(true);
    });

    this.store$.select(ProjectActions.selectAllProjects)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(res => { 
      if (res) {
         console.log(res)
        let data = res.filter(r => r != undefined)
        this.allProjects = data
        // this.projects = data.reverse().slice(0, 9);
        this.projects = data.map(item => ({ id: item.Id, value: item.Name }));
         console.log(this.projects)
      }
    });

    this.actions.pipe(ofType(SprintActions.fetchSprintsByProjectIdSuccess))
          .subscribe(({result}) => {
            this.allSprints = result.items
            this.sprints = result.items.map(item => ({ id: item.Id, value: item.Name })); 
            if(!result.items.length) this.sprints = []; this.toastr.info('No Sprint(s) found', 'Info')
             console.log(result);
          });

    this.actions.pipe(ofType(SprintActions.fetchSprintsByProjectIdFailure))
          .subscribe((err) => {
             console.log(err);
            this.toastr.error(err.err.ResponseMessage, 'Error')
          })
  }

  fetchSprints(project: any) {
    console.log(project)
    this.selectedProject = project
    if (project['id'])
      this.store$.dispatch(SprintActions.fetchSprintsByProjectId({ projectId: project['id'] }));
  }

  closeDialog() {
    // this.router.navigate(['/suite/pkg/project/add-project'], { replaceUrl: true });
    this.goBack();
  }

  goBack() {
    this.location.back();
  }

  proceed() {
    this.errormsg = ''

    if (this.selectedSprint['id']){
      let spr = this.allSprints.find((s: any) => s.Id == this.selectedSprint['id'])
      console.log(spr);
      
      if(spr && moment(spr?.EndDate).isBefore()){
        this.toastr.error('Sprint has ended, please select another')
        return
      }
      this._ui.toggleBackdropVisibility(false);
      let dialogConfig = new MatDialogConfig();
      dialogConfig.minHeight = '50vh';
      dialogConfig.maxHeight = '90vh';
      dialogConfig.minWidth = '30%';
      dialogConfig.maxWidth = '100%';
      dialogConfig.backdropClass = 'back-drop'
      dialogConfig.panelClass = 'custom-popup-child'
      dialogConfig.disableClose = true
      dialogConfig.data = { type: 'not', sprintId: this.selectedSprint['id'], project: this.selectedProject.value }
  
      this.dialog.open(NewTodoComponent, dialogConfig)
      .afterClosed().subscribe(() => {
        this.goBack();
      })
    }
      // this.router.navigate([`/suite/pkg/project/add-todo/${this.selectedSprint['id']}`], { replaceUrl: true });
    else this.errormsg = 'Please select Project and Sprint or create without Project'
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this._ui.toggleBackdropVisibility(false);
   }

   createTodo(){
    this._ui.toggleBackdropVisibility(false);

    // this.router.navigate([`/suite/pkg/project/add-todo/free`], {replaceUrl: true})
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '30%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child'
    dialogConfig.disableClose = true
    dialogConfig.data = { type: 'free', sprint: '', project: '' }

    this.dialog.open(NewTodoComponent, dialogConfig)
    .afterClosed().subscribe(() => {
      this.goBack();
    })
   }
}
