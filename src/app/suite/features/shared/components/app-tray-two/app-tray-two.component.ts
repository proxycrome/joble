import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environments';
import { Menu } from '../../models/menu/menu.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser, selectCurrentUserPackages, selectCurrentUserRole } from '@store/auth.store';
import { Subject, takeUntil } from 'rxjs';
import { BaseUrlService } from '../../services/base-url.service';

export interface packageStructure {
  pkgAlias: string,
  name: string,
  icon: string,
  isActive: boolean,
  external?: boolean,
  color: string,
  route: string
}

export class pkgNames { pkgAliasList = ['id','echo', 'joble', 'pays', 'event', 'ems', 'jobfy']}
@Component({
  selector: 'app-tray-two',
  templateUrl: './app-tray-two.component.html',
  styleUrls: ['./app-tray-two.component.scss']
})
export class AppTrayTwoComponent {
  private unsubscribe$: Subject<void> = new Subject();
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  @Output() selectionNotifier = new EventEmitter();

  MENU = new Menu();
  JobIDMENU = new Menu().jobIdMenu;
  jobPaysMENU = new Menu().jobPaysMenu;
  jobCRM = new Menu().crm;

  // jobidicon = JobIdIcon

  pkgAliasList = new pkgNames().pkgAliasList;

  // adminConsole = {name: 'Admin', icon: 'logos/admin.svg', route: 'https://admin.pactocoin.com/', isActive: true, external: true}
  adminConsole = {pkgAlias: 'admin', name: 'Admin', icon: 'logos/admin.svg', route: 'https://admin.jobpro.app/', isActive: true, color: '#d25673', external: true}
  // adminConsole = {pkgAlias: 'admin', name: 'Admin', icon: 'logos/admin.svg', route: 'https://admin.jobpro.app/', isActive: true, color: '#d25673', external: true}
  // adminConsole = {pkgAlias: 'admin', name: 'Admin', icon: 'logos/admin.svg', route: 'https://admin.pactocoin.com/', isActive: true, color: '#d25673', external: true}
  // adminConsole = {name: 'Admin', icon: 'logos/adminconsole.png', route: 'https://admin.jobpro.app/', isActive: true, external: true}

  pkgsIcons: packageStructure[] = [
    {pkgAlias: this.pkgAliasList[0], name: 'JobId', icon: 'logos/jobid.svg', isActive: true, color: '#EA3970', route: 'https://jobid.app'},
    {pkgAlias: this.pkgAliasList[1], name: 'Echo', icon: 'logos/echo.svg', isActive: false, color: '#134074', route: 'https://jobcrm.app'},
    // {pkgAlias: this.pkgAliasList[2], name: 'Joble', icon: 'logos/joble.svg', isActive: true, color: '#07C0EA', route: 'https://joble.app'},
    {pkgAlias: this.pkgAliasList[3], name: 'JobPays', icon: 'logos/jobpays.svg', isActive: true, color: '#008CFE', route: 'https://jobpays.app'},
    // {pkgAlias: this.pkgAliasList[4], name: 'JobEvent', icon: 'logos/jobevent.svg', isActive: false, color: '#DD6A30', route: 'https://jobevent.app'},
    // {pkgAlias: this.pkgAliasList[5], name: 'Caring Boss', icon: 'logos/caringboss.svg', isActive: false, color: '#F2AE2E', route: 'https://caringboss.io'},
    {pkgAlias: this.pkgAliasList[6], name: 'JobFy', icon: 'logos/jobfy.svg', isActive: false, color: '#4361EE', route: 'https://jobfy.app'},
  ];
  packageList: any;
  role: string | undefined;
  isAdmin: boolean = false;
  env: 'STAGING' | 'PRODUCTION' = environment.environment == 'STAGING' ? 'STAGING' : 'PRODUCTION'

  constructor(private router: Router, private store: Store, private base$: BaseUrlService) {
    this.store
    .select(selectCurrentUserPackages)
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((el) => {this.packageList = el; console.log(el)}
    );

    this.store
    .select(selectCurrentUserRole)
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((el) => this.role = el)
  }

  ngOnInit(): void{
    if(this.role == 'Super Admin'){
      this.isAdmin = true
    }

    console.log(this.env)
  }

  selectionMade(pkg: packageStructure) {
    if(pkg.name == 'Admin'){
      window.open(pkg.route, '_blank');
      return
    }
    if(pkg.isActive){
      localStorage.setItem('currentProduct', JSON.stringify(pkg));
      this.selectionNotifier.emit(pkg);
    }else{
      window.open(pkg.route, '_blank')
    }
  }

  backtoDashboard(){
    let subdomain = localStorage.getItem('subdomain') ||'' 
    let url = this.base$.getAppOnSubdomain(subdomain, '')
    window.open(url, '_blank')
  }
}
