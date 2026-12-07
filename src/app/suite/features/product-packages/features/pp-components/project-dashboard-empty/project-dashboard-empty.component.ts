import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'project-dashboard-empty',
  templateUrl: './project-dashboard-empty.component.html',
  styleUrls: ['./project-dashboard-empty.component.scss']
})
export class ProjectDashboardEmptyComponent {
  routeBase = '/suite/pkg/project';

  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  constructor(private router: Router) {

  }

  goToAdd() {
    this.router.navigate([`${this.routeBase}/add-project`]);
  }

}
