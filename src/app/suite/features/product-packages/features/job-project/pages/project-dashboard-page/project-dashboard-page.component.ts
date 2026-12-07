import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as ProjectActions from '@store/project.store';
import * as SprintActions from '@store/sprint.store';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { selectProjectById } from '@store/project.store';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CreateProjectComponent } from 'src/app/suite/features/shared/components/create-project/create-project.component';

@Component({
  selector: 'app-project-dashboard-page',
  templateUrl: './project-dashboard-page.component.html',
  styleUrls: ['./project-dashboard-page.component.scss'],
})
export class ProjectDashboardPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  subscriptions: Subscription = new Subscription();

  private unsubscribe: Subject<void> = new Subject();

  sprints: SprintModel[] = [];
  activeSprints: SprintModel[] = [];
  inactiveSprints: SprintModel[] = [];
  overdueSprints: SprintModel[] = [];

  adaptedSprints: any = {};
  adaptedSprintsKeys: any = [];

  project: ProjectModel = new ProjectModel();
  projectID: any;

  selectedTab = '';
  isLoading = false;

  selectedTeamMemberAvatars: IAvatar[] = [];
  selectedExternalMemberAvatars: string[] = [];

  projectValue: any = {};

  currencies = [
    { alias: 'USD', name: 'dollar', path: 'Dollar.png' },
    { alias: 'GBP', name: 'pound', path: 'Pound.png' },
    // { alias: 'YEN', name: 'yen', path: 'Yen.png'},
    // { alias: 'FRN', name: 'franc', path: 'Franc.png'},
  ];

  constructor(
    private store$: Store,
    private router: Router,
    private location: Location,
    private dialog: MatDialog,
    private user$: UserService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private notifier: NotifierService,
    private actions: Actions
  ) {
    this.route.params.subscribe((params) => {
      let projectId = this.route.snapshot.params['projectId'];
      this.projectID = projectId;

      this.store$
        .select(selectProjectById(projectId))
        .subscribe((project: any) => (this.project = project));

      this.store$.dispatch(
        SprintActions.fetchSprintsByProjectId({ projectId })
      );

      this.store$.dispatch(
        ProjectActions.fetchProjectActualValue({ projectId })
      );

      this.actions
        .pipe(ofType(SprintActions.fetchSprintsByProjectIdSuccess))
        .subscribe(({ result }) => {
          this.sprints = result.items.map((sprint) => {
            // Check if the status is 'EndSprint' and change it to 'Completed'
            if (sprint.Status === 'EndSprint') {
              return { ...sprint, Status: 'Completed' };
            }
            return sprint;
          });

          console.log(this.sprints, 'i am sprints');

          if (this.sprints.length) {
            let hashMap: any = {};

            this.sprints.map((sprint) => {
              if (!hashMap[sprint.Status]) hashMap[sprint.Status] = [];
              hashMap[sprint.Status].push(sprint);
            });

            this.adaptedSprints = hashMap;
            this.adaptedSprintsKeys = Object.keys(hashMap);
            this.selectedTab = this.adaptedSprintsKeys[0];

            console.log(this.adaptedSprintsKeys, 'i am adapted keys');
            console.log(this.adaptedSprints);
          } else {
            console.log(this.adaptedSprints);
            this.adaptedSprints = [];
          }
        });

      this.subscriptions.add(
        this.actions
          .pipe(ofType(SprintActions.removeSprintSuccess))
          .subscribe((data) => {
            this.store$.dispatch(
              SprintActions.fetchSprintsByProjectId({ projectId })
            );
          })
      );

      this.notifier.$isLoading
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((loading) => (this.isLoading = loading));
    });

    this.user$.$selectedTeamMemberAvatars.subscribe((value: IAvatar[]) => {
      console.log(value);
      if (value.length) {
        this.selectedTeamMemberAvatars = value;
        // this.router.navigate(['/suite/pkg/project/add-sprint/invite'+ this.project['Id']])
      }
    });
    this.user$.$selectedExternalMemberAvatars.subscribe((value: string[]) => {
      if (value.length) {
        this.selectedExternalMemberAvatars = value;
        // this.router.navigate(['/suite/pkg/project/add-sprint/'+ this.project['Id']])
      }
    });

    this.actions
      .pipe(ofType(ProjectActions.fetchProjectActualValueSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ result }) => {
        console.log(result);
        this.projectValue = result.Data;
      });
  }

  createSprint() {
    console.log(this.project['Id']);
    if (this.project['Id'])
      this.router.navigate(
        ['/suite/pkg/project/add-sprint/' + this.project['Id']],
        { replaceUrl: true }
      );
  }

  openMembersDialog() {
    if (this.project['Id'])
      this.router.navigate([
        `/suite/pkg/project/project-dashboard/${this.project['Id']}/set-project-rate`,
      ]);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.subscriptions.unsubscribe();
  }

  goBack() {
    this.location.back();
  }

  confirmationDialog(question: string, key: string, projectId: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key },
    });
    dialogRef.afterOpened().subscribe(() => {});
    dialogRef.afterClosed().subscribe((result) => {
      console.log(result);
      if (result) {
        if (result.key == 'delete') this.onDelete(projectId);
      }
    });
  }

  onDelete(projectId: string) {
    if (projectId)
      this.subscriptions.add(
        this.store$.dispatch(ProjectActions.removeProject({ id: projectId }))
      );

    this.subscriptions.add(
      this.actions
        .pipe(ofType(ProjectActions.removeProjectSuccess))
        .subscribe((data) => {
          this.toastr.info('', data.message);
          this.router.navigate(['/suite/pkg/project/all']);
        })
    );

    this.subscriptions.add(
      this.actions
        .pipe(ofType(ProjectActions.removeProjectFailure))
        .subscribe((data) => {
          this.toastr.error('', 'Failed to delete!');
        })
    );
  }
  openCreateProject() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.hasBackdrop = true;
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.disableClose = true;

    this.dialog.open(CreateProjectComponent, dialogConfig);
  }
  navigateToSprintPage(sprint: any) {
    this.router.navigate(['/suite/pkg/project/sprint', sprint.Id], {
      queryParams: { project: this.projectID },
    });
  }
}
