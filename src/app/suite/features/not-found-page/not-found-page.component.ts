import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { environment } from 'src/environments/environments';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-not-found-page',
  templateUrl: './not-found-page.component.html',
  styleUrls: ['./not-found-page.component.scss']
})
export class NotFoundPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  constructor(private location: Location, private auth$: AuthService){

  }

  goBack(){
    this.location.back()
    this.auth$.logoutToken(window.location.href);
  }
}
