import { Component, Input, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { ProjectReportModel } from 'src/app/suite/features/shared/models/project/project.model';
import { environment } from 'src/environments/environments';
import * as ProjectActions from '@store/project.store'
import * as ProjectReportActions from '@store/project-report.store'

@Component({
  selector: 'project-report-card',
  templateUrl: './project-report-card.component.html',
  styleUrls: ['./project-report-card.component.scss']
})
export class ProjectReportCardComponent {
  @Input() project: ProjectReportModel = new ProjectReportModel;
  subscriptions: Subscription = new Subscription();
  progress = 40;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  constructor( 
      private toastr: ToastrService,
      private store$: Store, 
      private router: Router,
      private actions: Actions ) { }

  avatars: IAvatar[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    //  console.log('changes', changes)
    let project = changes['project'].currentValue;

    if (project && project.Members.length) {
        let newMembers = project.Members.map((data: any) => ({ image: '', id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));
        this.avatars = [...newMembers]
    }
  }
  
  onDelete(projectId: string) {
    let choice = confirm("Are you sure you want to delete this project?")

    if(choice)
      this.subscriptions.add(
          this.store$.dispatch(ProjectActions.removeProject({ id: projectId })));
  
      this.subscriptions.add(
        this.actions.pipe(ofType(ProjectActions.removeProjectFailure))
        .subscribe(data => { this.toastr.error('', 'Failed to delete!') }))
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }
}
  