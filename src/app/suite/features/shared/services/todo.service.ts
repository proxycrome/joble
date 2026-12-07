import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, take, takeUntil } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { createTodoModel, TodoModel, todoStatus } from '../models/project/todo.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as TodoActions from '@store/todo.store';
import { Update } from '@ngrx/entity';
import { localKeys } from '../constants/local-keys';
import { getFromLocal } from 'src/app/utils/local-storage';
import { ConfirmationModal } from '../modals/confirmation-modal/confirmation-modal.component';
import { MatDialog } from '@angular/material/dialog';
@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private unsubscribe: Subject<void> = new Subject();
  private storageKey = 'selectedDate';

  user: any;
  API_BASE_URL = 'api';
  isStopped: boolean = false;

  private todoIsUpdatedSource = new Subject<boolean>();
  todoIsUpdated$ = this.todoIsUpdatedSource.asObservable();

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private httpUtils: HttpUtilService,
    private dialog: MatDialog,
    private store$: Store) {
    this.API_BASE_URL = this.$base.getURL();
    this.user = getFromLocal(localKeys.loggedInUser);
  }

  todoDetailCtrl = new BehaviorSubject<boolean>(false);
  $todoDetailCtrl = this.todoDetailCtrl.asObservable();

  updateTodoDetailCtrl(ctrl: boolean) {
    this.todoDetailCtrl.next(ctrl);
  }

  todoShow = new BehaviorSubject<boolean>(false);
  $todoShow = this.todoShow.asObservable();

  updateTodoShow(ctrl: boolean) {
    this.todoShow.next(ctrl);
  }

  todoDetailCtrl2 = new BehaviorSubject<boolean>(false);
  $todoDetailCtrl2 = this.todoDetailCtrl.asObservable();

  updateTodoDetailCtrl2(ctrl: boolean) {
    this.todoDetailCtrl.next(ctrl);
  }

  todoDetailList = new BehaviorSubject<any>({ selectedId: '', list: [], sectionTodoIds: [] });
  $todoDetailList = this.todoDetailCtrl.asObservable();

  updateTodoDetailList(selection: any) {
    this.todoDetailList.next(selection);
  }

  todoDetailList2 = new BehaviorSubject<any>({ selectedId: '', meta: {}, sectionTodoIds: [] });
  $todoDetailList2 = this.todoDetailCtrl.asObservable();

  updateTodoDetailList2(selection: any) {
    console.log(selection);

    this.todoDetailList2.next(selection);
  }

  fetchTodos(queryParams: QueryParamsModel): Observable<any> {
    const httpParams: HttpParams =
      this.httpUtils.getFindHTTPParams(queryParams);

    return this.http.get(this.API_BASE_URL + '/Todo/GetAllProjectMgmt_Todo', {
      params: httpParams,
    })
  }

  fetchTodoById(todoId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Todo/getprojectmgmt_todo/' + todoId);
  }

  fetchTodosBySprintId(sprintId: string, queryParams: QueryParamsModel, teamMemberIds?: string[]): Observable<any> {
    let httpParams: HttpParams = this.httpUtils.getFindHTTPParams(queryParams);
    if (teamMemberIds && teamMemberIds.length > 0) {
      httpParams = httpParams.append('TeamMemberIds', teamMemberIds.join(','));
    }
    return this.http.get(
      this.API_BASE_URL + '/Todo/GetAllProjectMgmt_TodoBySprint/' + sprintId,
      { params: httpParams }
    );
  }

  fetchTodosBySprintId_WithFilters(sprintId: string, filter: any): Observable<any> {
    return this.http.get(
      this.API_BASE_URL + '/Todo/GetAllProjectMgmt_TodoBySprint/' + sprintId
    );
  }

  // createTodo(todo: createTodoModel, sprintId: string): Observable<TodoModel> {
  //   return this.http.post<TodoModel>(
  //     this.API_BASE_URL + '/Todo/AddProjectMgmt_Todo/' + sprintId,
  //     todo
  //   );
  // }

  createTodo(todo: createTodoModel, sprintId: string = ''): Observable<TodoModel> {
    return this.http.post<TodoModel>(
      this.API_BASE_URL + '/Todo/AddProjectMgmt_Todo',
      todo
    );
  }

  getSuggestedTodoTime(payload: any): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL + '/Todo/timesuggestionsfortodo',
      payload
    );
  }

  createBulkTodo(todo: createTodoModel, userId: string = ''): Observable<TodoModel> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json-patch+json',
      'subDomain': 'localHost'
    });
    return this.http.post<TodoModel>(
      this.API_BASE_URL + '/todo/addbulktodo',
      todo,
      { headers }
    );
  }

  weeklyAnalyticsTodos(userid: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + `/todo/weekly_analytics/${userid}`)
  }

  speedStaminaAnalytics(userId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + `/Todo/GetUserTodoSpeedStaminaAnalytics/${userId}`)
  }

  fetchTodoFiles(todoId: string) {
    return this.http.get(
      this.API_BASE_URL + '/Todo/gettodofile/' + todoId
    );
  }

  deleteTodoFiles(todoId: string) {
    return this.http.delete(
      this.API_BASE_URL + '/Todo/DeleteTodoFile/' + todoId
    );
  }

  deleteTodo(todoId: string) {
    return this.http.delete(this.API_BASE_URL + '/Todo/DeleteTodo/' + todoId);
  }

  assignUsertoTodo(todoId: string, payload: any): Observable<any> {
    return this.http.post<any>(this.API_BASE_URL + `/Todo/assignusertotodo/${todoId}`, payload)
  }

  getTodoAnalyticsbyStatus(userid: string, params: any): Observable<any> {
    // let params = new HttpParams().append('startDate', startDate);
    // params.append('endDate', endDate);
    return this.http.get<any>(this.API_BASE_URL + `/todo/getusertodoanalyticsbystatus/${userid}`, { params: {...params} })
  }

  uploadTodoFile(todoId: string, file: any) {
    return this.http.post(
      this.API_BASE_URL + '/Todo/UploadTodoFie/' + todoId,
      file
    );
  }

  updateTodoOrderAndStatus(dataArr: any[]) {
    return this.http.put(
      this.API_BASE_URL + '/Todo/UpdateTodoOrderOrStatus', dataArr);
  }

  updateTodoStatus(todoid: string, status: string) {
    return this.http.put(
      this.API_BASE_URL + `/todo/updatetodostatus/${todoid}?status=${status}`, '');
  }

  updateTodoCountDown(TodoId: string, time: string) {
    return this.http.put(
      this.API_BASE_URL + '/Todo/UpdateTodoCountDown/' + TodoId, {}, { params: { time } });
  }

  fetchTodosByUserId(userId: string, queryParams?: QueryParamsModel): Observable<any> {
    if (!queryParams) {
      return this.http.get(`${this.API_BASE_URL}/Todo/GetProjectMgmt_TodoByUserId/${userId}`);
    }

    else {
      const httpParams: HttpParams =
        this.httpUtils.getFindHTTPParams(queryParams);

      return this.http.get(`${this.API_BASE_URL}/Todo/GetProjectMgmt_TodoByUserId/${userId}`, { params: httpParams })
    }
  }

  getTodoAnalytics(userid: string) {
    return this.http.get(
      this.API_BASE_URL + `/Todo/GetUserCompletedTodoAnalytics/${userid}`
    )
  }

  // Todo Timer Logic

  timer_value: any = "00:00:00";
  timer: any;
  startTime: number | undefined;
  timeElapsed = 0;
  isPaused = true;

  callAPI = new Subject();

  _pauseTimer = new BehaviorSubject<boolean>(this.isPaused);
  $pauseTimer = this._pauseTimer.asObservable();

  _stopTimer = new BehaviorSubject<boolean>(this.isStopped);
  $stopTimer = this._stopTimer.asObservable();

  _updatedTodo = new BehaviorSubject<TodoModel>(new TodoModel);
  $updatedTodo = this._updatedTodo.asObservable();

  _abortTodo = new BehaviorSubject<boolean>(false);
  $abortTodo = this._abortTodo.asObservable();

  updateTimer(value: boolean) {
    this._pauseTimer.next(value);
  }

  removeTimer(value: boolean) {
    this._stopTimer.next(value)
  }

  confirmationDialog(question: string, key: string, todo: TodoModel): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key }
    });

    dialogRef.afterOpened().subscribe(() => {
      // Close Dialog if it remains unattend too
      this.pauseTimer()
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log(result, 'result');

      if (result) {
        this.playNotifSound('notif.wav');
        this.updateTodoShow(true)
        // this._updatedTodo.next(todo)
        localStorage.removeItem('todo_running');
        this.timeToMilliseconds(todo.TimeSpent);
        this.startTimer(todo, status);
        this.isPaused = false;
        this.updateTimer(false);
      }
    })
  }

  startTimer(todo: TodoModel, status: any = '') {
    this.startTime = Date.now() - this.timeElapsed;

    let tod = localStorage.getItem('activeTodo')
    if (tod) {
      let t = JSON.parse(tod)

      if (t.Id != todo.Id) {
        this.pauseTimer()
        // this.confirmationDialog('You have a running Todo: \n' + t?.TodoName + '?', 'check-todo', t)
        // return
      }
    }
    clearInterval(this.timer)

    this.timer = setInterval(() => {
      let elapsedTime = Date.now() - (this.startTime as number);
      let hours = Math.floor(elapsedTime / 3600000);
      let minutes = Math.floor((elapsedTime / 60000) % 60);
      let seconds = Math.floor((elapsedTime / 1000) % 60);
      this.timer_value = this.pad(hours) + ":" + this.pad(minutes) + ":" + this.pad(seconds);

      let updatedTodo: Update<TodoModel> = {
        id: todo.Id,
        changes: {
          TimeSpent: this.timer_value,
          TodoStatus: status || todo.TodoStatus
        }
      }

      // clone
      let clone: any = {
        ...todo,
        UserId: this.user?.Id,
        TimeSpent: this.timer_value,
        Status: status || todo.TodoStatus
      };


      // To be debounced
      // this.store$.dispatch(TodoActions.updateTodo({update: clone}));
      this.store$.select(TodoActions.selectTodoById(todo.Id))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((_todo) => {
          if (_todo) {
            // console.log(_todo.Id);
            console.log('kept calling');

            this._updatedTodo.next(_todo)
            localStorage.setItem('todo_running', 'true');
            localStorage.setItem('activeTodo', JSON.stringify(_todo))
          }
        })
      console.log('bouncing');
      this.store$.dispatch(TodoActions.updateTodoTimeSpent({ update: updatedTodo }));
    }, 1000);
  }

  pauseTimer() {
    // Pause Sound
    // this.playNotifSound('Notification_8.wav');

    console.log('paused');
    this.playNotifSound('Notification_8.wav');
    localStorage.setItem('todo_running', 'false');
    localStorage.removeItem('activeTodo')
    clearInterval(this.timer);
    this.timeElapsed = Date.now() - (this.startTime as number);
    this.isPaused = true;
    this.updateTimer(true);
  }

  stopTimer() {
    this.playNotifSound('Notification_8.wav');
    this.updateTodoShow(false)

    clearInterval(this.timer);
    this.timeElapsed = Date.now() - (this.startTime as number);
    this.isPaused = true;
    this.isStopped = true
    this.updateTimer(true);
    this.removeTimer(true)
    setTimeout(() => {
      localStorage.removeItem('activeTodo')
      localStorage.setItem('todo_running', 'false');
    }, 2000);
  }

  playTimer(todo: TodoModel, status: string = '') {
    // Play Sound

    let tod = localStorage.getItem('activeTodo')
    if (tod) {
      let t = JSON.parse(tod)
      console.log('reached here');
      if (t.Id != todo.Id) {
        this.confirmationDialog('You have a running Todo: \n' + t?.TodoName + '. Do you want to close this and start a new one?', 'check-todo', todo)
        return
      }else{
        this.playNotifSound('notif.wav');
        this.updateTodoShow(true)
        // this._updatedTodo.next(todo)
        localStorage.removeItem('todo_running');
        this.timeToMilliseconds(todo.TimeSpent);
        this.startTimer(todo, status);
        this.isPaused = false;
        this.updateTimer(false);
      }
    } else {
      this.playNotifSound('notif.wav');
      this.updateTodoShow(true)
      // this._updatedTodo.next(todo)
      localStorage.removeItem('todo_running');
      this.timeToMilliseconds(todo.TimeSpent);
      this.startTimer(todo, status);
      this.isPaused = false;
      this.updateTimer(false);
    }
  }

  pad(num: number) {
    return num < 10 ? "0" + num : num;
  }

  timeToMilliseconds(time: string) {
    const [hours, minutes, seconds] = time.split(':');
    const milliseconds = (parseInt(hours, 10) * 60 * 60 * 1000) +
      (parseInt(minutes, 10) * 60 * 1000) +
      (parseInt(seconds, 10) * 1000);
    this.timeElapsed = milliseconds;
  }

  updateTodo(todo: any, id: string): Observable<any> {
    let todoData = todo;
    let todoId = id;
    return this.http.put<any>(this.API_BASE_URL + `/Todo/UpdateProjectMgmt_Todo/${todoId}`, todoData);
  }


  playNotifSound(soundNameExt: string) {
    let sound = new Howl({
      src: [`assets/sounds/${soundNameExt}`],
      volume: 0.5,
    });
    sound.play();
  }

  changeIsUpdateTodo(val: boolean): void {
    this.todoIsUpdatedSource.next(val);
  }

  todoIdSource = new BehaviorSubject<string | null>(null);
  todoId$ = this.todoIdSource.asObservable();

  setTodoId(id: string): void {
    this.todoIdSource.next(id);
  }

  getTodoId(): string | null {
    return this.todoIdSource.value;
  }

  saveSelectedDate(date: string): void {
    localStorage.setItem(this.storageKey, date);
  }

  getSelectedDate(): string | null {
    return localStorage.getItem(this.storageKey);
  }

}
