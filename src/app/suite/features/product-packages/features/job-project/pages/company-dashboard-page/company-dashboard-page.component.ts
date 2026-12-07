// Angular
import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as ProjectActions from '@store/project.store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { pipe, takeUntil } from 'rxjs';
// RXJS
import { Observable } from 'rxjs/internal/Observable';
import { Subject } from 'rxjs/internal/Subject';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
// Model

@Component({
  selector: 'app-company-dashboard-page',
  templateUrl: './company-dashboard-page.component.html',
  styleUrls: ['./company-dashboard-page.component.scss']
})
export class CompanyDashboardPageComponent implements OnDestroy {
  private unsubscribe: Subject<void> = new Subject();
  hasError$: Observable<any>;

  projects$: Observable<ProjectModel[]>;

  // project: any

  constructor(private store$: Store, private router: Router, private actions$: Actions) {
    this.hasError$ = this.store$.select(ProjectActions.selectError);

    this.projects$ = this.store$.select(ProjectActions.selectAllProjects);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
   }
}
