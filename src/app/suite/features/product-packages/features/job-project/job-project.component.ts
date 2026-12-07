// Angular
import { Component, HostListener, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as ProjectActions from '@store/project.store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { pipe, Subscription, takeUntil } from 'rxjs';
// RXJS
import { Observable } from 'rxjs/internal/Observable';
import { Subject } from 'rxjs/internal/Subject';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { environment } from 'src/environments/environments';
// Model
import { Menu } from '../../../shared/models/menu/menu.model';
import { menuConstants } from '../../../shared/models/menu/menu.enum';
import { UiStateService } from '../../../shared/services/ui-state.service';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-job-project',
  templateUrl: './job-project.component.html',
  styleUrls: ['./job-project.component.scss']
})
export class JobProjectComponent implements OnInit, OnDestroy {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  MENU = new Menu();
  subscriptions: Subscription = new Subscription();

  sidebarFullWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  currentSidebarWidth: number = this.sidebarFullWidth;

  widthStyle = '';

  projectAdd$: Observable<any>;
  favIcon: HTMLLinkElement = document.querySelector('#favicon')!;

  @Input() openAside = false;
  rightBar: string = '';

  isShowRightBar!: boolean;
  showToggle!: boolean;
  toggleIconUrl: string = "right-sidebar-arrow.png";

  screenWidth!: number;
  

  constructor(private _ui: UiStateService, private store$: Store, private actions$: Actions, private title: Title) {
    this.store$.dispatch(ProjectActions.fetchProjects({ page: { pageNumber: 1, pageSize: 10 } }));
    this.projectAdd$ = this.actions$.pipe(ofType(ProjectActions.addProjectSuccess));

    this.refetchProjectsOnAdd();
    this._ui.isShowRightBar$.subscribe(res => {
      this.isShowRightBar = res;
    });
    this.getScreenWidth();
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this._ui.$sidebarWidth.subscribe((width: number) => {
        this.currentSidebarWidth = width;
        this.computeDashboardWidth();
      }
    ));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  computeDashboardWidth() {
    this.widthStyle = `calc(100vw - ${this.currentSidebarWidth}px)`;
  }

  refetchProjectsOnAdd() {
    this.subscriptions.add(
      this.projectAdd$.subscribe({
        next: () => {
          this.store$.dispatch(ProjectActions.fetchProjects({ page: { pageNumber: 1, pageSize: 5 } }));
        }
      }))
  }

  getMousePosition(event: any) {
    const sizeToShowIcon = this.screenWidth - 40;
    if (event.x > sizeToShowIcon) {
      this.showToggle = true
    } else {
      this.showToggle = false;
    }
  }

  toggle() {
    this._ui.changeIsShowRightBar(true)
  }

  changeImageUrl() {
    this.toggleIconUrl = "direction-left.png";
  }

  resetImageUrl() {
    this.toggleIconUrl = "right-sidebar-arrow.png";
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.getScreenWidth();
  }

  getScreenWidth() {
    this.screenWidth = window.innerWidth;
  }

}
