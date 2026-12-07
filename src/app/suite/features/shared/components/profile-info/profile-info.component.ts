import { Component, OnInit, Input, HostListener } from '@angular/core';
import { UiStateService } from '../../services/ui-state.service';
import { BaseUrlService } from '../../services/base-url.service';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'profile-info',
  templateUrl: './profile-info.component.html',
  styleUrls: ['./profile-info.component.scss']
})
export class ProfileInfoComponent implements OnInit{
  @Input() imgUrl: string = '';
  @Input() userFirstName: string = '';
  @Input() userLastName: string = '';
  @Input() avatarHeight!: any;
  @Input() avatarWidth!: any;
  @Input() userRole: string = '';
  @Input() jobid: string = '';


  public height: any = 45;
  public width: any = 45;

  show: boolean = true;
  isRightOpen: boolean = false;

  constructor(
    private ui: UiStateService,
    private base$: BaseUrlService,
    private cookie$: CookieService
  ) {
    this.ui.$rightSidebar.subscribe((e) => this.isRightOpen = e)
  }

  ngOnInit() {
    this.setAvatarSize(window.innerWidth);
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.setAvatarSize(event.target.innerWidth);
  }

  setAvatarSize(windowWidth: number): void {
    if (windowWidth > 1400) {
      this.height = 55;
      this.width = 55;
    } else if (windowWidth < 1400) {
      this.height = 40;
      this.width = 40;
    }
  }

  openId(){
    let subdomain = this.cookie$.get('subdomain') || '';
    // const link = `https://${subdomain}.id.${this.base$.getHostName()}/#/main/individual/profile`;
    const link = 'localhost:42332/jobid'
    window.open(link, '_blank')
  }
}
