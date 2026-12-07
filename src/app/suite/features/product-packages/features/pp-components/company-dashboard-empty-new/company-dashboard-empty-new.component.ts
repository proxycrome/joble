import { Component, HostListener, Inject, NgZone, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { environment } from 'src/environments/environments';
import { TourStartComponent } from '../tour-start/tour-start.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { TourService } from 'ngx-ui-tour-md-menu';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';
import { CreateProjectComponent } from 'src/app/suite/features/shared/components/create-project/create-project.component';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import * as authActions from '@store/auth.store';
import { userProfileModel } from 'src/app/suite/features/shared/models/user/profile.model';
import { AddProjectPageComponent } from '../../job-project/pages/add-project-page/add-project-page.component';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { DOCUMENT } from '@angular/common';
import { PersonalityTestService } from 'src/app/suite/features/shared/services/personality-test.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-company-dashboard-empty-new',
  templateUrl: './company-dashboard-empty-new.component.html',
  styleUrls: ['./company-dashboard-empty-new.component.scss']
})
export class CompanyDashboardEmptyNewComponent implements OnInit {
  routeBase = '/suite/pkg/project';
  imageBaseUrl: string = environment.assetsImagesBaseUrl;
  permissions = PermissionLists
  currentStep: number = 0
  isAIOnboarding: boolean = true;
  private unsubscribe: Subject<void> = new Subject();
  currentUser: userProfileModel = new userProfileModel();
  showFallbackImage: boolean = false;
  emptyDashBoardWidth!: number;
  isFloatingChartOpen!: boolean;
  personalityTestResult: any;
  authUser: any;

  constructor(
    private permission$: PermissionsService,
    private router: Router,
    private cookieService: CookieService,
    private tour$: TourService,
    private dialog: MatDialog,
    private aiOnboardingService: AiOnboardingService,
    private store$: Store,
    private ngZone: NgZone,
    @Inject(DOCUMENT) private document: Document,
    private uiState: UiStateService,
    private personalityTestService: PersonalityTestService,
    private toastr: ToastrService,
    ) {
      this.aiOnboardingService.stepChanged$.subscribe((step: number) => {
        this.currentStep = step;
        if (this.currentStep === 0) {
          this.endOnboarding();
        }
      });
      this.uiState.isFloatingChartOpen$.subscribe((val: boolean) => {
        this.isFloatingChartOpen = val;
      })
      this.store$.select(authActions.selectCurrentUser)
        .pipe(takeUntil(this.unsubscribe)).subscribe((user: any) => {
          this.authUser = user
        }
      )
  }

  ngOnInit(): void {
    this.getUserDetails();
    this.tour$.initialize([{
      anchorId: 'add-project',
      content: 'Easily create a new project from here',
      title: 'Add Project',
      enableBackdrop: true,
      route: 'suite/pkg/project/company-dashboard',
      popoverClass: 'custom-tour',
      endBtnTitle: 'Skip'
    }], {
      route: 'suite/pkg/project'
    });

    let startTour = this.cookieService.get('tour')
    if (!startTour) {
      let verified = localStorage.getItem('isVerified')!
      // if(verified && !startTour) this.tourStart()
      this.cookieService.set("tour", '1', 100)
    }

    // if (this.isAIOnboarding) {
    //   this.startOnboarding();
    // }

  }

  tourStart() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.maxHeight = '90vh';
    dialogConfig.maxWidth = '100%';
    dialogConfig.position = { top: '15%', right: '75%' };
    dialogConfig.hasBackdrop = true;
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.disableClose = true;

    this.dialog.open(TourStartComponent, dialogConfig)
      .afterClosed().subscribe((el) => {
        if (el) {
          this.tour$.start()
        }
      })
  }

  goToAdd() {
    this.router.navigate([`${this.routeBase}/company-dashboard/add-project`]);
  }

  checkPerm(perm: string) {
    return this.permission$.isPermitted(perm)
  }

  startOnboarding(): void {
    this.currentStep++;
    this.aiOnboardingService.changeStep(this.currentStep);
  }

  endOnboarding(): void {
    // this.dialog.closeAll();
  }

  openCreateProject() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.hasBackdrop = true;
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.disableClose = true;

    this.dialog.open(CreateProjectComponent, dialogConfig)
  }


  getUserDetails() {
    this.store$.select(authActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe)).subscribe(user => {
        user ? this.currentUser = user : null;
        if (this.currentUser.UserId) {
          this.fetchPersonalityTestResult();
        }
      })
  }

  onImageError() {
    this.showFallbackImage = true;
  }

  goToPersonalityTest() {
    // window.open('https://personality.pactocoin.com', '_blank');

    this.gotoPersonality()
  }


  gotoPersonality() {
    if (this.authUser) {
      const link = environment.personality;
      const targetDomain = environment.personality + 'index.html';
      
      // Create iFrame
      let iFrame = this.appendFrame(targetDomain);
      setTimeout(() => {
        let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
        if (iWindow) {
          try {
            let msg = { key: 'tenantUser', data: this.authUser }
            iWindow.postMessage(JSON.stringify(msg), targetDomain);
            setTimeout(() => {
              // console.log(iWindow?.fetch(targetDomain) , 'posted check');
              console.log(targetDomain, 'posted check');
              // console.log(msg, 'posted check');
              this.ngZone.run(() => { window.open(link, '_blank') })
            }, 200); // Optional
          }
          catch (e) {
            alert('Pls try again!');
          }
        }
      }, 1000); // Some delay
    }
  }

  appendFrame(src: any) {
    const iframe = document.createElement('iframe');
    iframe.id = "user-iframe";
    iframe.style.display = "none";
    (<HTMLIFrameElement>iframe).src = src;

    document.body.appendChild(iframe);
    return (this.document.getElementById('user-iframe'));
  }

  fetchPersonalityTestResult() {
    this.personalityTestService.fetchPersonalityTestResult(this.currentUser.UserId).subscribe(
      {
        next: (res) => {
          this.personalityTestResult = res;
        },
        error: (err: HttpErrorResponse) => {
          const errorMessage =
            err?.error?.ResponseMessage
        },
      }
    )
  }


}
