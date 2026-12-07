// Angular
import {
  AfterViewInit,
  Component,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';

// RXJS
import { Subject } from 'rxjs/internal/Subject';
import { DOCUMENT, Location } from '@angular/common';
import { Store } from '@ngrx/store';
import * as authActions from '@store/auth.store';
import * as aiActions from '@store/ai-avatar.store';
import * as TodoActions from '@store/todo.store';
import { TodoModel } from '../shared/models/project/todo.model';
import { TodoService } from '../shared/services/todo.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationModal } from '../shared/modals/confirmation-modal/confirmation-modal.component';
import { BehaviorSubject, catchError, interval, take, takeUntil } from 'rxjs';
import { userProfileModel } from '../shared/models/user/profile.model';
import { PersonalityTestService } from '../shared/services/personality-test.service';
import { ChatService } from '../shared/services/chat.service';
import { CompareProductivityService } from '../shared/services/compare-productivity.service';
import { HttpErrorResponse } from '@angular/common/http';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { UiStateService } from '../shared/services/ui-state.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environments';
import { fetchTeamMembersWithSkills } from '@store/team-member-skills.store';
import { PushNotificationService } from '../shared/services/push-notification.service';
import { Platform } from '../shared/models/telephony/call.enums';

interface dashboardModel {
  personalityTestResult: any;
  weeklytodos: any;
  todoAnalytics: any;
  workCircle: any;
  productivityComparison: any;
  globalProductivityComparison: any;
  speedStaminaAnalytics: any;
  industryComparison: any;
}

@Component({
  selector: 'app-product-packages',
  templateUrl: './product-packages.component.html',
  styleUrls: ['./product-packages.component.scss'],
})
export class ProductPackagesComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private unsubscribe: Subject<void> = new Subject();
  iconBaseUrl = environment.assetsIconsBaseUrl;

  idleTimeout: any;
  idleTime: number = 36000000; //10mins

  intervalTimeout: any;
  cronIntervalTime = 60000; // 1 min

  openDialogTimeout: any;
  openDialogTime: number = 240000; //4mins

  storageTodo: TodoModel = new TodoModel();

  isPaused = false;
  todoShow: boolean = false;

  currentUser: userProfileModel = new userProfileModel();
  userid: any;

  dashboard: dashboardModel = {
    personalityTestResult: null,
    weeklytodos: null,
    todoAnalytics: null,
    workCircle: null,
    productivityComparison: null,
    globalProductivityComparison: null,
    speedStaminaAnalytics: null,
    industryComparison: null,
  };

  dashboardData = new BehaviorSubject<dashboardModel>(this.dashboard);
  $dashboardData = this.dashboardData.asObservable();
  cloneInterval: any;
  cloneTimer: number = 0;
  durationInSeconds: number = 0;
  overdue: boolean = false;
  overduePercent: number = 0;
  overdueNumber: number = 0;

  isMini: boolean = false;
  targetTime: number = 0;
  overdueInterval: any;
  overdueTimer: number = 0;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private dialog: MatDialog,
    private todo$: TodoService,
    private personalityTestService: PersonalityTestService,
    private compareProductivity$: CompareProductivityService,
    private chat$: ChatService,
    private toastr: ToastrService,
    private ui$: UiStateService,
    private dbService: NgxIndexedDBService,
    private store$: Store,
    private readonly pushNotificationService: PushNotificationService
  ) {
    let todoExist = localStorage.getItem('activeTodo');
    if (todoExist) {
      this.storageTodo = JSON.parse(todoExist);

      // Listen For Updates
      this.store$
        .select(TodoActions.selectTodoById(this.storageTodo.Id))
        .subscribe((todo) => {
          if (todo) this.storageTodo = todo;
        });

      // Run Once on Reload of Component
      setTimeout(() => {
        this.confirmationDialog(
          'Would you like to continue this Todo: \n' +
            this.storageTodo?.TodoId +
            '?',
          'continue-todo',
          this.storageTodo
        );
      }, 1000);
    }
    this.store$.dispatch(aiActions.fetchAvatarCharacter());
    this.store$.dispatch(fetchTeamMembersWithSkills());
    let count = 1;
    this.$dashboardData.subscribe((el) => {
      count = count + 1;
      if (count == 10) this.ui$.dashboardUpdate.next(true);
    });

    this.ui$.$refreshDashboard.subscribe((el) => {
      if (el) {
        this.getDashboardData();
        this.ui$.refreshDashboard.next(false);
      }
    });

    this.ui$.$updateWorkCircleFilterValue.subscribe((val) => {
      this.getWorkCircle(val);
      this.ui$.updateWorkCircleSource.next(false);
    });

    this.store$
      .select(authActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user) => {
        user ? (this.currentUser = user) : null;
      });

    this.store$
      .select(authActions.selectCurrentUserId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((id: any) => {
        this.userid = id;
        this.store$.dispatch(
          TodoActions.fetchTodosByUserId({
            userId: this.userid,
            page: {
              pageNumber: 1,
              pageSize: 100,
              statusParam: '',
              app: 'Joble',
              strictStartDate: false,
            },
          })
        );
      });

    this.startCronJob();

    this.todo$.$pauseTimer.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (val) => {
        this.isPaused = val;
        // this.initFromStorge();
        if (val) {
          this.updateTodoTimeSpentAPI();
          clearInterval(this.cloneInterval);
          clearInterval(this.overdueInterval);
          return clearInterval(this.intervalTimeout);
        } else {
          //console.log(val);
          clearInterval(this.intervalTimeout);
          return this.startCronJob();
        }
      },
    });

    this.todo$.$updatedTodo.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (todo: TodoModel) => {
        if (todo.Id != this.storageTodo.Id) {
          clearInterval(this.cloneInterval);
          clearInterval(this.overdueInterval);
          this.cloneTimer = 0;
          this.store$
            .select(TodoActions.selectTodoById(todo.Id))
            .subscribe((tod) => {
              if (tod) {
                this.storageTodo = tod;
              }
            });
          this.checkDuration(this.storageTodo);
        }
      },
    });

    this.todo$.$todoShow.pipe(takeUntil(this.unsubscribe)).subscribe((show) => {
      this.todoShow = show;
      if (show) {
        clearInterval(this.cloneInterval);
        clearInterval(this.overdueInterval);
        this.cloneTimer = 0;
        this.checkDuration(this.storageTodo);
      } else {
        clearInterval(this.cloneInterval);
        clearInterval(this.overdueInterval);
        this.cloneTimer = 0;
      }
    });

    this.store$
      .select(authActions.selectCurrentUser)
      .pipe(take(1))
      .subscribe((user) => {
        if (user) {
          const unsubscribe = new Subject<void>();
          this.pushNotificationService.initializeNotification();
          this.pushNotificationService.token$
            .pipe(takeUntil(unsubscribe))
            .subscribe((token) => {
              if (token) {
                unsubscribe.next();
                unsubscribe.complete();

                this.pushNotificationService
                  .createServerToken({
                    Application: 'Joble',
                    Subdomain: user.userCompany.tenant.Subdomain,
                    Token: token,
                    userId: user.Id,
                    Platform: Platform.WEB,
                  })
                  .subscribe({ next: () => {}, error: () => {} });
              }
            });
        }
      });

    this.pushNotificationService.message$.subscribe((message) => {
      if (message) {
        console.log('New message received:', message);
        let notification: Notification;

        if (message.data) {
          switch (message.data['key']) {
            case 'chat':
              notification = new Notification(
                message.notification?.title || '',
                {
                  body: message.notification?.body,
                  icon: this.iconBaseUrl + 'joble-circle-blue.png',
                }
              );
              break;
          }
        }
      }
    });
  }

  reset() {
    this.storageTodo = new TodoModel();
  }

  startCronJob() {
    this.intervalTimeout = setInterval(() => {
      this.updateTodoTimeSpentAPI();
    }, this.cronIntervalTime);
  }

  updateTodoTimeSpentAPI() {
    let activeTodoStr = localStorage.getItem('activeTodo');
    if (activeTodoStr) {
      let activeTodo: TodoModel = JSON.parse(activeTodoStr);
      this.store$.dispatch(
        TodoActions.updateTodoCountDown({
          todoId: activeTodo.Id,
          time: activeTodo.TimeSpent,
        })
      );
    }
  }

  ngOnInit(): void {
    this.resetIdleTimeout();
  }

  ngAfterViewInit(): void {}

  getDashboardData() {
    this.fetchPersonalityTestResult();
    this.getWeeklyTodos();
    this.getTodoAnalysis();
    this.getWorkCircle();
    this.getProductivityComparission();
    this.getGlobalProductivityComparisson();
    this.getSpeedStaminaAnalytics();
    this.getIndustryProductivityComparisson();
  }

  fetchPersonalityTestResult() {
    this.personalityTestService
      .fetchPersonalityTestResult(this.currentUser.UserId)
      .subscribe({
        next: (res) => {
          this.dashboard.personalityTestResult = res;
          this.dashboardData.next(this.dashboard);

          this.dbService
            .getByIndex('dashboard', 'key', 'personalityTestResult')
            .subscribe((check: any) => {
              if (check) {
                this.dbService
                  .update('dashboard', {
                    id: check.id,
                    key: 'personalityTestResult',
                    value: res,
                  })
                  .subscribe();
              } else {
                this.dbService
                  .add('dashboard', {
                    key: 'personalityTestResult',
                    value: res,
                  })
                  .subscribe();
              }
            });
        },
        error: (err: HttpErrorResponse) => {
          const errorMessage = err?.error?.ResponseMessage;
        },
      });
  }

  getWeeklyTodos() {
    this.todo$
      .weeklyAnalyticsTodos(this.userid)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.dashboard.weeklytodos = res;
          this.dashboardData.next(this.dashboard);
          this.dbService
            .getByIndex('dashboard', 'key', 'weeklytodos')
            .subscribe((check: any) => {
              if (check) {
                this.dbService
                  .update('dashboard', {
                    id: check.id,
                    key: 'weeklytodos',
                    value: res,
                  })
                  .subscribe();
              } else {
                this.dbService
                  .add('dashboard', { key: 'weeklytodos', value: res })
                  .subscribe();
              }
            });
        },
      });
  }

  getTodoAnalysis() {
    this.todo$
      .getTodoAnalytics(this.userid)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res: any) => {
          if (res['Data']) {
            this.dashboard.todoAnalytics = res['Data'];
            this.dashboardData.next(this.dashboard);
            this.dbService
              .getByIndex('dashboard', 'key', 'todoAnalytics')
              .subscribe((check: any) => {
                if (check) {
                  this.dbService
                    .update('dashboard', {
                      id: check.id,
                      key: 'todoAnalytics',
                      value: res,
                    })
                    .subscribe();
                } else {
                  this.dbService
                    .add('dashboard', { key: 'todoAnalytics', value: res })
                    .subscribe();
                }
              });
          }
        },
      });
  }

  getWorkCircle(val?: string) {
    this.ui$.isFetchingWorkCircleSource.next(true);
    this.chat$
      .getWorkCircle(val)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.dashboard.workCircle = res;
          this.dashboardData.next(this.dashboard);

          this.dbService
            .getByIndex('dashboard', 'key', 'workCircle')
            .subscribe((check: any) => {
              if (check) {
                this.dbService
                  .update('dashboard', {
                    id: check.id,
                    key: 'workCircle',
                    value: res,
                  })
                  .subscribe();
              } else {
                this.dbService
                  .add('dashboard', { key: 'workCircle', value: res })
                  .subscribe();
              }
            });

          if (val !== '' && val !== undefined && val !== null) {
            this.ui$.dashboardUpdate.next(true);
          }
          this.ui$.isFetchingWorkCircleSource.next(false);
        },
      });
  }

  getProductivityComparission() {
    this.compareProductivity$
      .getuserweeklycompanyactivityscore(this.currentUser.UserId)
      .subscribe({
        next: (res) => {
          if (res.Data) {
            this.dashboard.productivityComparison = res;
            this.dashboardData.next(this.dashboard);
            this.dbService
              .getByIndex('dashboard', 'key', 'productivityComparison')
              .subscribe((check: any) => {
                if (check) {
                  this.dbService
                    .update('dashboard', {
                      id: check.id,
                      key: 'productivityComparison',
                      value: res,
                    })
                    .subscribe();
                } else {
                  this.dbService
                    .add('dashboard', {
                      key: 'productivityComparison',
                      value: res,
                    })
                    .subscribe();
                }
              });
          }
        },
      });
  }

  getGlobalProductivityComparisson() {
    this.compareProductivity$
      .getuserweeklyglobalactivityscore(this.currentUser.UserId)
      .subscribe({
        next: (res) => {
          this.dashboard.globalProductivityComparison = res;
          this.dashboardData.next(this.dashboard);
          this.dbService
            .getByIndex('dashboard', 'key', 'globalProductivityComparison')
            .subscribe((check: any) => {
              if (check) {
                this.dbService
                  .update('dashboard', {
                    id: check.id,
                    key: 'globalProductivityComparison',
                    value: res,
                  })
                  .subscribe();
              } else {
                this.dbService
                  .add('dashboard', {
                    key: 'globalProductivityComparison',
                    value: res,
                  })
                  .subscribe();
              }
            });
        },
      });
  }

  getSpeedStaminaAnalytics() {
    this.todo$
      .speedStaminaAnalytics(this.userid)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.dashboard.speedStaminaAnalytics = res;
          this.dashboardData.next(this.dashboard);
          this.dbService
            .getByIndex('dashboard', 'key', 'speedStaminaAnalytics')
            .subscribe((check: any) => {
              if (check) {
                this.dbService
                  .update('dashboard', {
                    id: check.id,
                    key: 'speedStaminaAnalytics',
                    value: res,
                  })
                  .subscribe();
              } else {
                this.dbService
                  .add('dashboard', {
                    key: 'speedStaminaAnalytics',
                    value: res,
                  })
                  .subscribe();
              }
            });
        },
        error: (err: HttpErrorResponse) => {
          const errorMessage = err?.error?.ResponseMessage;
        },
      });
  }

  getIndustryProductivityComparisson() {
    this.compareProductivity$
      .getuserweeklyIndustryactivityscore(this.currentUser.UserId)
      .subscribe({
        next: (res) => {
          if (res.Data) {
            this.dashboard.industryComparison = res.Data;
            this.dashboardData.next(this.dashboard);
            this.dbService
              .getByIndex('dashboard', 'key', 'industryComparison')
              .subscribe((check: any) => {
                console.log(check);
                if (check) {
                  this.dbService
                    .update('dashboard', {
                      id: check.id,
                      key: 'industryComparison',
                      value: res,
                    })
                    .subscribe();
                } else {
                  this.dbService
                    .add('dashboard', { key: 'industryComparison', value: res })
                    .subscribe();
                }
              });
          }
        },
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    clearTimeout(this.idleTimeout);
    clearInterval(this.intervalTimeout);
  }

  @HostListener('mousemove') onmousemove() {
    this.resetIdleTimeout();
  }

  @HostListener('keydown') onkeydown() {
    this.resetIdleTimeout();
  }

  resetIdleTimeout() {
    clearTimeout(this.idleTimeout);
    this.idleTimeout = setTimeout(() => {
      let todoExist = localStorage.getItem('activeTodo');
      if (todoExist) {
        this.storageTodo = JSON.parse(todoExist);
        this.confirmationDialog(
          'Idle time exceeded! Would you like to stop todo: ' +
            this.storageTodo?.TodoId +
            '?',
          'idle-todo',
          this.storageTodo
        );
      }
    }, this.idleTime); // 10 minutes
  }

  // Dialogs

  confirmationDialog(question: string, key: string, todo: TodoModel): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key },
    });

    dialogRef.afterOpened().subscribe(() => {
      clearTimeout(this.openDialogTimeout);

      // Close Dialog if it remains unattend too
      this.openDialogTimeout = setTimeout((something: any) => {
        if (something) this.clearAllRunningTasks();
      }, this.openDialogTime);
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log(result, 'result');

      if (result) {
        if (result.key == 'continue-todo') {
          clearTimeout(this.openDialogTimeout);
          this.todo$.playTimer(todo);
        }

        if (result.key == 'idle-todo') {
          this.clearAllRunningTasks();
        }
      } else {
        this.todo$.stopTimer();
        clearTimeout(this.openDialogTimeout);
      }
    });
  }

  clearAllRunningTasks() {
    this.todo$.pauseTimer();
    // Clear Timers
    clearInterval(this.intervalTimeout);
    clearTimeout(this.openDialogTimeout);
    // Clear Browser Storage
    localStorage.removeItem('activeTodo');
    // Close every open dialog
    this.dialog.closeAll();
    // Hide Movable Panel
    this.storageTodo = new TodoModel();
    // Notify others
    this.todo$._abortTodo.next(true);
  }

  pauseTimer() {
    // Pause Sound
    this.todo$.pauseTimer();
    clearInterval(this.cloneInterval);
    clearInterval(this.overdueInterval);
  }

  stopTimer() {
    this.todo$.stopTimer();
    clearInterval(this.cloneInterval);
    clearInterval(this.overdueInterval);
    this.cloneTimer = 0;
  }

  playTimer(todo: TodoModel) {
    this.todo$.playTimer(todo);
  }

  startCloneTimer() {
    clearInterval(this.cloneInterval);
    this.cloneInterval = setInterval(() => {
      this.overduePercent =
        (this.convertStringtoSec(this.storageTodo.TimeSpent) /
          this.durationInSeconds) *
        100;
      this.overdue = this.cloneTimer < 0;
      this.cloneTimer--;
      if (this.overdue) {
        clearInterval(this.cloneInterval);
        this.countUp();
      }
    }, 1000);
  }

  countUp() {
    this.overdueTimer = Math.abs(this.cloneTimer);
    this.overdueInterval = setInterval(() => {
      this.overdueTimer++;
      // console.log(this.overdueTimer);
    }, 1000);
  }

  setTimerTime() {
    let dateTime = new Date();
    let setupTime = this.durationInSeconds + dateTime.getTime() / 100;
    this.targetTime = setupTime;

    this.startCloneTimer();
  }

  completeTodo() {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: {
        question: 'Are you sure you want to complete this Todo?',
        key: 'complete',
      },
    });
    dialogRef.afterOpened().subscribe(() => {
      // Pause all Todos
      this.todo$.pauseTimer();
      clearInterval(this.cloneInterval);
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result['key'] == 'complete')
        this.completeTodoRequest(this.storageTodo.Id);
    });
  }

  completeTodoRequest(todoId: string) {
    this.todo$
      .updateTodoStatus(todoId, 'Completed')
      .pipe(takeUntil(this.unsubscribe), take(1))
      .subscribe((res: any) => {
        if (res['ResponseCode'] == '200') {
          this.toastr.success('Status Changed Successfully');
          this.todo$.stopTimer();
          this.todo$.changeIsUpdateTodo(true);
          this.ui$.refreshDashboard.next(true);
          this.store$.dispatch(
            TodoActions.fetchTodosByUserId({
              userId: this.userid,
              page: {
                pageNumber: 1,
                pageSize: 100,
                statusParam: '',
                app: 'Joble',
              },
            })
          );
        }
      });
  }

  checkDuration(todo: TodoModel) {
    let d = todo.Duration.split(' ');
    let h = 0;
    let m = 0;
    let s = 0;

    d.map((t: string) => {
      if (t.includes('h')) {
        let hr = t.match(/\d/g)?.join('') || '';
        h = parseInt(hr, 10);
      }
      if (t.includes('m')) {
        let mr = t.match(/\d/g)?.join('') || '';
        m = parseInt(mr, 10);
      }
      if (t.includes('s')) {
        let sr = t.match(/\d/g)?.join('') || '';
        s = parseInt(sr, 10);
      }
    });

    this.durationInSeconds = h * 3600 + m * 60 + s;

    this.cloneTimer =
      this.durationInSeconds -
      this.convertStringtoSec(this.storageTodo.TimeSpent);

    if (this.cloneTimer) {
      console.log('called');
      this.setTimerTime();
    }
  }

  convertStringtoSec(time: string): number {
    let d = time.split(':');

    let h = parseInt(d[0]) * 3600;
    let m = parseInt(d[1]) * 60;
    let s = parseInt(d[2]);

    return h + m + s;
  }
}
