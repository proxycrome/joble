import { ChangeDetectorRef, Component, Inject, Input, NgZone, OnDestroy, OnInit } from '@angular/core';
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';

// NGRX
import * as authActions from '@store/auth.store';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import * as projectActions from '@store/project.store';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
import { NotificationState } from '@store/notification';
import { MatDialog } from '@angular/material/dialog';
import { DOCUMENT } from '@angular/common';
import { packageStructure } from 'src/app/suite/features/shared/components/app-tray-two/app-tray-two.component';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { ITenantUser, PersistUserService } from 'src/app/suite/features/shared/services/persist-user.service';

@Component({
  selector: 'dashboard-topbar',
  templateUrl: './dashboard-topbar.component.html',
  styleUrls: ['./dashboard-topbar.component.scss'],
})
export class DashboardTopbarComponent {
  @Input() style?: { [key: string]: string };
  @Input() workspace: string = '';
  subscriptions: Subscription = new Subscription();
  notifications$: Observable<string[]> = new Observable;
  notifications: any[] = []

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  sidebarFullWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  currentSidebarWidth: number = this.sidebarFullWidth;

  isSubmenuOpen = false;

  showPkgs = false;

  private unsubscribe: Subject<void> = new Subject();

  searchTerm = '';
  searchResult$: Observable<any>;

  selected: string = 'All Categories';
  categories: any = ['All Categories, Projects', 'Todos', 'Sprints']

  constructor(
    private cdr: ChangeDetectorRef,
    private _ui: UiStateService,
    private store$: Store,
    private router: Router,
    private actions: Actions,
    private dialog: MatDialog,
    private ngZone: NgZone,
    private base$: BaseUrlService,
    private persistUser$: PersistUserService,
    @Inject(DOCUMENT) private document: Document,
    private notifyStoreSlice$: Store<NotificationState>,
  ) {


    
    this.searchResult$ = this.actions.pipe(
      ofType(projectActions.globalSearchResults)
    );
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this._ui.$sidebarWidth.subscribe((width: number) => {
        this.currentSidebarWidth = width;
      })
    );

    this.subscriptions.add(
      this._ui.$submenuOpen.subscribe((state: boolean) => {
         console.log(state);
        this.isSubmenuOpen = state;
      })
    );
  }

  searchResult: any = [];
  globalSearch(term: string) {

    if (term) {
      this.searchTerm = term;
      console.log(term);
      this.store$.dispatch(projectActions.globalSearch({ searchTerm: term }));
    } else {
    }

    this.searchResult$.subscribe(({ result }) => {
       console.log(result);
      this.searchResult = result;
    });
  }

  resetSearch() {
    this.searchResult = [];
    // this.searchTerm = '';
  }

  searchNavigator(to: string, id: string) {
    if (to === 'Projects' && id) {
      this.router.navigate(['/suite/pkg/project/project-dashboard/' + id]);
    } else if ((to === 'Sprints' || to === 'Todos') && id)
      this.router.navigate(['/suite/pkg/project/sprint/' + id]);
    // else if (to === 'Todos' && id)
    //   this.router.navigate(['/suite/pkg/project/sprint/'+ id])
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.subscriptions.unsubscribe();
  }
}
