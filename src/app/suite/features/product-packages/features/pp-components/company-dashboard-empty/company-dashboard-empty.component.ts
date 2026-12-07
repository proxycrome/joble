import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { environment } from 'src/environments/environments';
import { TourStartComponent } from '../tour-start/tour-start.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { TourService } from 'ngx-ui-tour-md-menu';
import { CreateProjectComponent } from 'src/app/suite/features/shared/components/create-project/create-project.component';

@Component({
  selector: 'company-dashboard-empty',
  templateUrl: './company-dashboard-empty.component.html',
  styleUrls: ['./company-dashboard-empty.component.scss']
})
export class CompanyDashboardEmptyComponent {
  routeBase = '/suite/pkg/project';

  imageBaseUrl: string = environment.assetsImagesBaseUrl;
  permissions = PermissionLists

  constructor(
    private permission$: PermissionsService, 
    private router: Router, 
    private cookieService: CookieService,
    private tour$: TourService,
    private dialog: MatDialog,
    ) {

  }

  ngOnInit(): void{
    // this.tour$.initialize([{
    //   anchorId: 'add-project',
    //   content: 'Easily create a new project from here',
    //   title: 'Add Project',
    //   enableBackdrop: true,
    //   route: 'suite/pkg/project/company-dashboard',
    //   popoverClass: 'custom-tour',
    //   endBtnTitle: 'Skip'
    // }], {
    //   route: 'suite/pkg/project'
    // });

    // let startTour = this.cookieService.get('tour')
    // if(!startTour){
    //   let verified = localStorage.getItem('isVerified')!
    //   if(verified && !startTour) this.tourStart()
    //   this.cookieService.set("tour", '1', 100)
    // }

  }

  tourStart(){
    let dialogConfig = new MatDialogConfig();
    dialogConfig.maxHeight = '90vh';
    dialogConfig.maxWidth = '100%';
    dialogConfig.position = {top: '15%', right: '75%'};
    dialogConfig.hasBackdrop = true;
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.disableClose = true;

    this.dialog.open(TourStartComponent, dialogConfig)
    .afterClosed().subscribe((el) => {
      if(el){
        this.tour$.start()
      }
    })
  }
  
  goToAdd() {
    this.router.navigate([`${this.routeBase}/company-dashboard/add-project`]);
  }

  createProject() {
      let dialogConfig = new MatDialogConfig();
      dialogConfig.hasBackdrop = true;
      dialogConfig.panelClass = 'custom-popup-child';
      dialogConfig.disableClose = true;
  
      this.dialog.open(CreateProjectComponent, dialogConfig)
  }

  checkPerm(perm: string){
    return this.permission$.isPermitted(perm)
  }
}
