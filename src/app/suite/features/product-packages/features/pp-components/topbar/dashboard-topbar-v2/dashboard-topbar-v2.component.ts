import { ChangeDetectorRef, Component, Inject, Input, NgZone, OnDestroy, OnInit } from '@angular/core';
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import * as TodoActions from '@store/todo.store'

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
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dashboard-topbar-v2',
  templateUrl: './dashboard-topbar-v2.component.html',
  styleUrls: ['./dashboard-topbar-v2.component.scss']
})
export class DashboardTopbarV2Component implements OnInit {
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
  categories: any = ['All Categories', 'Projects', 'Todos', 'Sprints'];
  searchLoading: boolean = false;
  searchOpen: boolean = false;
  noofitems: number = 0;

  isRightOpen: boolean = false;

  constructor(
    private cdr: ChangeDetectorRef,
    private _ui: UiStateService,
    private store$: Store,
    private router: Router,
    private actions: Actions,
    private todo$: TodoService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private ngZone: NgZone,
    private base$: BaseUrlService,
    private persistUser$: PersistUserService,
    @Inject(DOCUMENT) private document: Document,
    private notifyStoreSlice$: Store<NotificationState>,
  ) {
    this._ui.$rightSidebar.subscribe((e) => this.isRightOpen = e)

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

  highlightLink(val: string) {
    let term = this.searchTerm.toLowerCase()
    if (val.toLowerCase().includes(term)) {
      let text = val.toLowerCase().replace(term, `<span class="keyword">${term}</span>`)
      let element = document.querySelectorAll('span')
      if (element) element.forEach((t, i) => {
        if (t.className == 'keyword') {
          t.style.background = '#FDEAD3'
          t.style.color = '#F6941F'
        }
      })
      return text
    } else return val
  }

  searchResult: any = [];
  originalSearchResult: any = [];

  globalSearch(term: any) {
    this.searchLoading = true
    this.noofitems = 0

    if (term) {
      this.searchOpen = true
      this.searchTerm = term;
      console.log(term);
      this.store$.dispatch(projectActions.globalSearch({ searchTerm: term }));
    } else {
      this.searchOpen = false
    }

    this.searchResult$.subscribe(({ result }) => {
      console.log(result);
      this.searchLoading = false
      this.searchResult = result;
      this.originalSearchResult = result
      this.calcarray(result)
    });
  }

  calcarray(result: any) {
    this.noofitems = 0
    for (const key in result) {
      if (Object.prototype.hasOwnProperty.call(result, key)) {
        let element = result[key];
        this.noofitems = this.noofitems + element.length
      }
    }
  }

  filterCate() {
    console.log(this.selected);
    console.log(this.originalSearchResult);

    let arr = { Projects: [], Todos: [], Sprints: [] }

    switch (this.selected) {
      case 'Projects':
        arr.Projects = this.originalSearchResult['Projects']
        break;
      case 'Todos':
        arr.Todos = this.originalSearchResult['Todos']
        break;
      case 'Sprints':
        arr.Sprints = this.originalSearchResult['Sprints']
        break;
      default:
        arr = this.originalSearchResult
        break;
    }
    this.searchResult = arr
    this.calcarray(this.searchResult)
  }

  resetSearch() {
    // this.searchResult = [];
    // this.searchTerm = '';
    this.searchOpen = false
  }

  searchNavigator(to: string, id: string) {
    console.log(to, id);
    
    if (to === 'Projects' && id) {
      this.router.navigate(['/suite/pkg/project/project-dashboard/' + id]);
    } else if (to === 'Sprints')
      this.router.navigate(['/suite/pkg/project/sprint/' + id]);
    else if (to === 'Todos' && id){
      if(this.checkExist(id)){
        this.todo$.updateTodoDetailCtrl(true);
        this.todo$.updateTodoDetailList({ selectedId: id, list: [] })
      }else this.toastr.error('Todo not found')
    }
  }

  checkExist(id: string){
    let stat
    this.store$.select(TodoActions.selectTodoById(id))
    .subscribe((tod) => tod ? stat = true : stat = false)
    return stat
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.subscriptions.unsubscribe();
  }

}
