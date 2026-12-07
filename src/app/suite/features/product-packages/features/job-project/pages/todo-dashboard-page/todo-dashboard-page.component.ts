import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-todo-dashboard-page',
  templateUrl: './todo-dashboard-page.component.html',
  styleUrls: ['./todo-dashboard-page.component.scss']
})
export class TodoDashboardPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  constructor(private location: Location) {
  }

  goBack() {
    this.location.back();
  }
}
