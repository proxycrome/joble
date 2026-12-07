import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription, Subject, takeUntil } from 'rxjs';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { ProjectModel, ProjectReportModel } from 'src/app/suite/features/shared/models/project/project.model';
import { SprintModel, SprintReportModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { environment } from 'src/environments/environments';
import * as SprintReportActions from '@store/sprint-report.store';
import * as ProjectReportActions from '@store/project-report.store';
import { Actions, ofType } from '@ngrx/effects';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-report-dashboard-page',
  templateUrl: './report-dashboard-page.component.html',
  styleUrls: ['./report-dashboard-page.component.scss']
})
export class ReportDashboardPageComponent implements OnInit {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;

  private unsubscribe: Subject<void> = new Subject();
  subscriptions: Subscription = new Subscription();

  selectedTab = "";
  viewType = 'grid';

  sprints: SprintReportModel[] = [];
  projects: ProjectReportModel[] = [];

  isLoading = false;

  projectAvatars: any[] = [];
  message401 = 'message401';

  constructor(
    private store$: Store, 
    private router: Router, 
    private route: ActivatedRoute, 
    private notifier: NotifierService,
    private actions: Actions,
    private location: Location,
    private toastr: ToastrService, 
  ) {
    const fullUrl = this.location.path(true);
     console.log(fullUrl); 

    if (!fullUrl.includes('?tabs='))
      this.selectATab("SprintReports")
    else {
      if (fullUrl.includes('?tabs=ProjectReports')) this.selectATab("ProjectReports")
      else if (fullUrl.includes('?tabs=SprintReports')) this.selectATab("SprintReports")
    }

    this.store$.select(SprintReportActions.selectAllSprintReports).subscribe((sprints) => {
      if(sprints) { 
        this.sprints = sprints 
      }
    })

    // this.store$.select(ProjectReportActions.selectAllProjectReports).subscribe((projects) => {
    //   if(projects) { this.projects = projects }})

    this.fetchSprintReport()
    this.fetchProjectReport()

    this.notifier.$isLoading.pipe(takeUntil(this.unsubscribe)).subscribe(loading => this.isLoading = loading );
  }

  ngOnInit(): void {
    
  }

  fetchSprintReport() {
    this.message401 = '';

    this.store$.dispatch(SprintReportActions.fetchSprintReports());

    this.actions.pipe(ofType(SprintReportActions.fetchSprintReportsSuccess))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(({result}) => {
      this.sprints = result; 
       console.log(result);
      
      // setTimeout(() =>  this.store$.dispatch(ProjectReportActions.fetchProjectReports()), 900);
    });

    this.actions.pipe(ofType(SprintReportActions.fetchSprintReportsFailure))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(({err}) => {
      this.toastr.info(err.error.Message, '');

        if (err.status === 401)
          this.message401 = err.error.Message;
    });
  }

  fetchProjectReport() {
    this.message401 = '';

    this.store$.dispatch(ProjectReportActions.fetchProjectReports())

    this.actions.pipe(ofType(ProjectReportActions.fetchProjectReportsSuccess))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(({result}) => {
      this.projects = result; 

      this.projects.forEach((project) => {
        if (project.Members.length) {
          let newMembers: IAvatar[] = project.Members.map((data: any) => ({ image: '', id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));
          this.projectAvatars.push({ teamMembers: newMembers})
        } else this.projectAvatars.push({ teamMembers: []})

      });

       console.log(result);
    });

    this.actions.pipe(ofType(ProjectReportActions.fetchProjectReportsFailure))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(({err}) => {
      this.toastr.info(err.error.Message, '');

        if (err.status === 401)
          this.message401 = err.error.Message;
    });
  }

  selectATab(tab: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tabs: tab },
      queryParamsHandling: 'merge' // Preserve existing query params
    });

    this.route.queryParams.subscribe(params => {
      this.selectedTab = params['tabs'];
       console.log('Tabs parameter value:', this.selectedTab);
    });
  }

  goBack() {
    this.location.back();
  }

  onDelete(id: any, key: string) {
    let choice = confirm(`Are you sure you want to delete this ${key}?`)
  
    if (key == 'project' && choice) 
      this.store$.dispatch(ProjectReportActions.removeProjectReport({ id }))
    else if (key == 'sprint' && choice) 
      this.store$.dispatch(SprintReportActions.removeSprintReport({ id }))

  
    this.actions.pipe(ofType(ProjectReportActions.removeProjectReportSuccess))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(() => this.toastr.info('Project deleted successfully'));

    this.actions.pipe(ofType(ProjectReportActions.removeProjectReportFailure))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(() => this.toastr.info('Delete failed'));
  }

  onEdit(val: any) {}

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.subscriptions.unsubscribe();
  }
}
