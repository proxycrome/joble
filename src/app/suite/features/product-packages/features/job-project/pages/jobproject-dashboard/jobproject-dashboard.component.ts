import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as ProjectActions from '@store/project.store';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';

@Component({
  selector: 'app-jobproject-dashboard',
  templateUrl: './jobproject-dashboard.component.html',
  styleUrls: ['./jobproject-dashboard.component.scss']
})
export class JobprojectDashboardComponent {

  private unsubscribe: Subject<void> = new Subject();
  hasError$: Observable<any>;

  projects$: Observable<ProjectModel[]>;

  // project: any

  constructor(private store$: Store, private router: Router, private actions$: Actions) {
    this.hasError$ = this.store$.select(ProjectActions.selectError);

    this.projects$ = this.store$.select(ProjectActions.selectAllProjects);
  }

  ngOnInit(): void{
    // this.projects$.pipe(takeUntil(this.unsubscribe))
    // .subscribe({
    //   next: res => {

    //   }
    // })
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
   }
}
