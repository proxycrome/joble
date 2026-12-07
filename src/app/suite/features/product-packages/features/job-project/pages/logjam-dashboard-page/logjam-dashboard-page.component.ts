import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-logjam-dashboard-page',
  templateUrl: './logjam-dashboard-page.component.html',
  styleUrls: ['./logjam-dashboard-page.component.scss']
})
export class LogjamDashboardPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  constructor(private location: Location, private router: Router) {
  }

  goBack() {
    this.location.back();
  }

  createSprint() {
    this.router.navigate(['/suite/pkg/project/add-sprint/logjam'])
  }
}
