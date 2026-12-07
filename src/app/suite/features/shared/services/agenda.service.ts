import {
  IMeeting,
  IMeetingNotificationPrompt,
  ITeamMember,
  acceptorrejectPayload,
  IExternalMeeting,
  bookExternalMeeting,
  RescheduleBookedExternalMeeting,
  responseParams,
} from './../models/project/meeting.model';
import {
  BehaviorSubject,
  catchError,
  map,
  Observable,
  of,
  pluck,
  shareReplay,
  Subject,
  takeUntil,
  tap,
} from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import {
  IMeetingTimeFilter,
  IMeetingFrequency,
  IMeetingNotificationTime,
  ITeamMembersFilter,
  IMeetingQueryParam,
} from '../models/project/meeting.model';
import { environment } from 'src/environments/environments';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { BaseUrlService } from './base-url.service';
import { JOBPRO_MEETING_BASE_URL_TOKEN } from '../constants/meeting-link';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { HttpUtilService } from './http-util.service';
import {
  AgendaGenerationRequest,
  AgendaRunnerProcess,
  AgendaRunnerState,
  AgendaRunnerStatus,
  Profile,
} from '../models/meeting';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from '../helpers/http.helper';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationModal } from '../modals/confirmation-modal/confirmation-modal.component';

@Injectable({
  providedIn: 'root',
})
export class AgendaService {
  API_BASE_URL = 'api';
  userId: string = '';
  private unsubscribe$: Subject<void> = new Subject();

  temporary_id: BehaviorSubject<string> = new BehaviorSubject<string>('');
  temporary_id$: Observable<string> = this.temporary_id.asObservable();

  startPreAgenda: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(
    false
  );
  startPreAgenda$: Observable<boolean> = this.startPreAgenda.asObservable();
  agendaRunnerState = new BehaviorSubject<AgendaRunnerState>({
    activeProcess: null,
    status: AgendaRunnerStatus.Stopped,
  });
  private runnerAbort$ = new Subject<void>();

  constructor(
    @Inject(JOBPRO_MEETING_BASE_URL_TOKEN) private meetingBaseURL: string,
    private http: HttpClient,
    private httpUtils: HttpUtilService,
    private $base: BaseUrlService,
    private store: Store,
    private toastr: ToastrService,
    private dialog: MatDialog
  ) {
    this.API_BASE_URL = this.$base.getURL();
    this.store
      .select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        if (comp) {
          this.userId = comp.user.Id;
        }
      });
  }

  getMeetingFrequency(): Observable<IMeetingFrequency[]> {
    return of([
      {
        id: 'OneOff',
        title: 'One-off',
      },
      {
        id: 'Daily',
        title: 'Daily',
      },
      // {
      //   id: 'Weekly',
      //   title: 'Weekly',
      // },
      {
        id: 'Monthly',
        title: 'Monthly',
      },
      {
        id: 'Yearly',
        title: 'Yearly',
      },
      {
        id: 'custom',
        title: 'Custom Time',
      },
    ]);
  }

  getMeetingRange(): Observable<IMeetingFrequency[]> {
    return of([
      {
        id: '1',
        title: 'Today',
      },
      {
        id: '2',
        title: 'This Week',
      },
      {
        id: '3',
        title: 'This Month',
      },
    ]);
  }

  getMeetingDocument(meetingID: string) {
    return this.http.get(
      `${this.API_BASE_URL}/calender/getdocument/${meetingID}`
    );
  }

  postAuthData(endpoint: any, data: any) {
    return this.http.post<any[]>(this.API_BASE_URL + endpoint, data);
  }

  getAuthData(endpoint: any) {
    return this.http
      .get<any[]>(this.API_BASE_URL + endpoint)
      .pipe(shareReplay());
  }

  postAIData(endpoint: any, data: any) {
    return this.http.post<any[]>(this.$base.AI_BASE_URL + endpoint, data);
  }

  getAIData(endpoint: any) {
    return this.http
      .get<any[]>(this.$base.AI_BASE_URL + endpoint)
      .pipe(shareReplay());
  }
  postData(endpoint: any, data: any): Promise<any> {
    return this.http.post(this.API_BASE_URL + endpoint, data).toPromise();
  }

  getRecentMeetings(userId: string) {
    return this.http.get(
      `${this.API_BASE_URL}/calender/get_user_most_recent_meetings?UserId=${userId}`
    );
  }

  getMeetings(userId: any, queryParams?: IMeetingQueryParam) {
    const { dailyDate, endDate, startDate } = queryParams
      ? queryParams
      : new IMeetingQueryParam();
    return this.http
      .get<any>(
        `${this.API_BASE_URL}/Calender/get_user_meetings?UserId=${userId}&StartDate=${startDate}&EndDate=${endDate}&DailyDate=${dailyDate}`
      )
      .pipe(
        map((result) => result.Data as IMeeting[]),
        map((data) => data.filter((rec) => !!rec)),
        map((data) =>
          data.map((rec) => ({
            ...rec,
            MeetLink: `${this.meetingBaseURL}/${rec.MeetingId}`,
          }))
        ),
        map((data) =>
          data.sort(
            (a: any, b: any) =>
              new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime()
          )
        ),
        // map((data) => data.reverse()),
        catchError(() => of([]))
      );
  }

  getAllMeetings(userId: any, queryParams?: IMeetingQueryParam) {
    const { dailyDate, endDate, startDate } = queryParams
      ? queryParams
      : new IMeetingQueryParam();
    return this.http
      .post<any>(`${this.API_BASE_URL}/Calender/getallmeetings`, {
        StartDate: startDate,
        EndDate: endDate,
        DailyDate: dailyDate,
        UserIds: userId,
      })
      .pipe(
        map((result) => {
          const meetings = Object.entries(result.Data).flatMap(
            ([Profile, userEvents]) =>
              (userEvents as any).map((event: any) => ({
                ...event,
                Profile,
              }))
          );
          return meetings as IMeeting[];
        }),
        // map((result) => result.Data as IMeeting[]),
        map((data) => data.filter((rec) => !!rec)),
        map((data) =>
          data.map((rec) => ({
            ...rec,
            MeetLink: `${this.meetingBaseURL}/${rec.MeetingId}`,
          }))
        ),
        map((data) =>
          data.sort(
            (a: any, b: any) =>
              new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime()
          )
        ),
        // map((data) => data.reverse()),
        catchError(() => of([]))
      );
  }

  getTeamMeetingsCalendar(
    userIds: string[],
    queryParams?: IMeetingQueryParam
  ): Observable<IMeeting[]> {
    const { dailyDate, endDate, startDate } = queryParams
      ? queryParams
      : new IMeetingQueryParam();
    let queryString = `StartDate=${startDate}&EndDate=${endDate}&DailyDate=${dailyDate}`;

    if (userIds.length) {
      queryString += `&UserId=${userIds}`;
    }
    return this.http
      .get<any>(`${this.API_BASE_URL}/Calender/GetAllMeetings?${queryString}`)
      .pipe(
        map((res) => {
          const result = (res.Data || []) as IMeeting[];
          return (result as any)?.Data.all;
        }),
        map((data) => data.reverse()),
        catchError(() => of([]))
      );
  }

  getEvents(userId: string, queryParams?: IMeetingQueryParam) {
    const { dailyDate, endDate, startDate } = queryParams
      ? queryParams
      : new IMeetingQueryParam();
    return this.http
      .get<any>(
        `${this.API_BASE_URL}/Calender/get-user-events?UserId=${userId}&StartDate=${startDate}&EndDate=${endDate}&DailyDate=${dailyDate}`
      )
      .pipe(
        map((result) => result.Data as IMeeting[]),
        map((data) => data.filter((rec) => !!rec)),
        map((data) =>
          data.map((rec) => ({
            ...rec,
            MeetLink: `${this.meetingBaseURL}/${rec.MeetingId}`,
          }))
        ),
        map((data) =>
          data.sort(
            (a, b) =>
              new Date(a.StartDate).getMilliseconds() -
              new Date(b.StartDate).getMilliseconds()
          )
        ),
        catchError(() => of([]))
      );
  }

  getMeetingTimeFilters(): Observable<IMeetingTimeFilter[]> {
    return of([
      {
        value: 0,
        title: 'Today',
        description: `Today’s`,
      },
      {
        value: 1,
        title: 'Tommorrow',
        description: `Tommorrow’s`,
      },
      {
        value: 7,
        title: 'Next 7 days',
        description: `Next 7 days'`,
      },
      {
        value: 30,
        title: 'Next 30 days',
        description: `Next 30 days'`,
      },
      {
        value: 60,
        title: 'Next 60 days',
        description: `Next 60 days'`,
      },
    ]);
  }

  getTeamMembersMeetingFilters(): Observable<ITeamMembersFilter[]> {
    return of([
      {
        id: 'project',
        icon: `${environment.assetsIconsBaseUrl}status-up.svg`,
        title: 'project',
      },
      {
        id: 'position',
        icon: `${environment.assetsIconsBaseUrl}user-tag.svg`,
        title: 'position',
      },
    ]);
  }

  addMeeting(payload: any): Observable<IMeeting> {
    return this.http
      .post<any>(this.API_BASE_URL + '/calender/addcalender', payload)
      .pipe(
        map((result) => result?.Data),
        map((res) => ({
          ...res,
          MeetLink: `${this.meetingBaseURL}/${res.MeetingId}`,
        })),
        shareReplay()
      );
  }

  getSuggestedSkills(payload: any): Observable<IMeeting> {
    return this.http
      .post<any>(
        this.$base.AI_BASE_URL + '/calendar/suggest-meeting-skills-and-level',
        payload
      )
      .pipe(shareReplay());
  }

  getSkillMatch(payload: any): Observable<IMeeting> {
    return this.http
      .post<any>(
        this.$base.AI_BASE_URL + '/calendar/skill-match-with-levels',
        payload
      )
      .pipe(shareReplay());
  }
  generatePostMeetingAgenda(payload: any): Observable<IMeeting> {
    return this.http
      .post<any>(
        this.$base.AI_BASE_URL + '/calendar/post-generated-meeting-agenda',
        payload
      )
      .pipe(shareReplay());
  }

  getMeetingDuration(payload: any): Observable<IMeeting> {
    return this.http
      .post<any>(
        this.$base.AI_BASE_URL + '/calendar/predict-meeting-time',
        payload
      )
      .pipe(shareReplay());
  }

  updateMeeting(payload: any): Observable<IMeeting> {
    return this.http
      .put<any>(
        this.API_BASE_URL + '/Calender/UpdateOrRescheduleCalender',
        payload
      )
      .pipe(
        map((result) => result?.Data),
        map((res) => ({
          ...res,
          MeetLink: `${this.meetingBaseURL}/${res.MeetingId}`,
        })),
        shareReplay()
      );
  }

  getTeamMembers(): Observable<ITeamMember[]> {
    return this.http
      .get<any>(`${this.API_BASE_URL}/Identity/GetTeamMembers`)
      .pipe(
        shareReplay(),
        map((result) => result.Data as ITeamMember[])
      );
  }

  getMeetingById(meetingId: string) {
    return this.http
      .get<any>(`${this.API_BASE_URL}/Calender/GetMeetingById/${meetingId}`)
      .pipe(map((result) => result.Data as IMeeting));
  }

  processMeetingResponse(payload: responseParams): Observable<any> {
    let params = {
      MeetingId: payload.MeetingId,
      AcceptedUser: payload.AcceptedUser,
      ResponseTyp: payload.ResponseType,
      Invitee: payload.Invitee,
      InviteeEmail: payload.InviteeEmail,
      AcceptedUserEmail: payload.AcceptedUserEmail,
      subdomain: payload.subdomain,
    };
    return this.http.post<any>(
      `${this.API_BASE_URL}/calender/processmeetingresponse`,
      params
    );
  }

  acceptorrejectMeeting(payload: acceptorrejectPayload): Observable<any> {
    return this.http.put<any>(
      `${this.API_BASE_URL}/calender/acceptorrejectproposeddateandtime`,
      payload
    );
  }

  deleteMeeting(meetingId: string, userId: string) {
    return this.http
      .delete<any>(
        `${this.API_BASE_URL}/Calender/RemoveMemberFromCalender/${userId}?calenderId=${meetingId}`
      )
      .pipe(map((result) => result.Data as ITeamMember[]));
  }

  cancelMeeting(meetingId: string, userId: string, message: string) {
    return this.http.patch<any>(
      `${this.API_BASE_URL}/Calender/DeleteMeeting/${meetingId}?userId=${userId}`,
      {
        userId,
        message,
      }
    );
    // .pipe(map((result) => result.Data as ITeamMember[]));
  }

  getExternalMeeting(): Observable<any> {
    return this.http
      .get<any>(
        `${this.API_BASE_URL}/calender/GetExternalMeetings/${this.userId}`
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  getAllExternalMeeting(): Observable<any> {
    return this.http
      .get<any>(`${this.API_BASE_URL}/calender/getallexternalmeetings`)
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  getExternalMeetingbyId(id: string): Observable<any> {
    return this.http
      .get<any>(`${this.API_BASE_URL}/calender/getexternalmeetingbyid/${id}`)
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  addExternalMeeting(payload: IExternalMeeting): Observable<any> {
    return this.http
      .post<any>(`${this.API_BASE_URL}/Calender/CreateExternalMeeting`, payload)
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  updateExternalMeeting(
    payload: IExternalMeeting,
    externalId: string
  ): Observable<any> {
    return this.http
      .put<any>(
        `${this.API_BASE_URL}/Calender/updateexternalmeeting/${externalId}`,
        payload
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  bookExternalMeeting(payload: bookExternalMeeting): Observable<any> {
    return this.http
      .post<any>(`${this.API_BASE_URL}/calender/bookexternalmeeting`, payload)
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  getBookedExternalMeeting(id: string): Observable<any> {
    return this.http
      .get<any>(`${this.API_BASE_URL}/calender/getbookedexternalmeeting/${id}`)
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  getBookedExternalMeetingByUserid(userid: string): Observable<any> {
    return this.http
      .get<any>(
        `${this.API_BASE_URL}/calender/getbookedexternalmeetingsbyuserid/${userid}`
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  updateExternalBookedMeeting(
    id: string,
    payload: RescheduleBookedExternalMeeting
  ): Observable<any> {
    return this.http
      .put<any>(
        `${this.API_BASE_URL}/calender/reschedulebookedexternalmeeting/${id}`,
        payload
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  cancelExternalBookedMeeting(id: string, payload: string): Observable<any> {
    return this.http
      .put<any>(
        `${this.API_BASE_URL}/calender/cancelbookedexternalmeeting/${id}?reason=${payload}`,
        ''
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  lockExternalMeeting(id: string, lockMeeting: boolean): Observable<any> {
    return this.http
      .put<any>(
        `${this.API_BASE_URL}/calender/lockexternalmeeting/${id}?lockMeeting=${lockMeeting}`,
        ''
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  updateRunnerState(update: Partial<AgendaRunnerState>) {
    const state = this.agendaRunnerState.value;
    const agendaState = state.agenda ?? {};
    const agendaDataState = state.agenda?.data ?? {};
    const agenda = update.agenda ?? {};
    const agendaData = agenda.data ?? {};
    const updated = {
      ...state,
      ...update,
      agenda: {
        ...agendaState,
        ...agenda,
        data: { ...agendaDataState, ...agendaData },
      },
    };
    this.agendaRunnerState.next(updated);
  }

  clearRunnerState() {
    this.agendaRunnerState.next({
      activeProcess: null,
      status: AgendaRunnerStatus.Stopped,
    });
  }

  startRunner(request: AgendaGenerationRequest) {
    if (!request.meeting_owner_id) {
      this.toastr.warning('Meeting Owner not selected', 'Warning');
      return;
    }
    const state = this.agendaRunnerState.value;
    if (state.status === AgendaRunnerStatus.Running) {
      this.dialog
        .open(ConfirmationModal, {
          data: {
            question:
              'Are you sure you want to generate a new agenda, this will stop the current process',
          },
        })
        .afterClosed()
        .subscribe((response) => {
          if (response) {
            this.runnerAbort$.next();
            this.runnerAbort$.complete();
            this.startRunnerProcess(request);
          }
        });
      return;
    }

    this.startRunnerProcess(request);
  }

  private startRunnerProcess(request: AgendaGenerationRequest) {
    this.runnerAbort$ = new Subject<void>();
    this.agendaRunnerState.next({
      activeProcess: null,
      status: AgendaRunnerStatus.Running,
      request,
    });
    this.getWelcomeMessage();
  }

  createPreAgenda(endpoint: any, data: any, headers: any) {
    return this.http.post<any[]>(this.$base.AI_BASE_URL + endpoint, data);
  }

  generateAgenda(param: string) {
    const { request } = this.agendaRunnerState.value;
    const headers = new HttpHeaders({
      section: param,
    });

    return this.createPreAgenda(
      `/calendar/meeting-creation-agenda?section=${param}`,
      request,
      { headers }
    ).pipe(takeUntil(this.runnerAbort$));
  }

  getWelcomeMessage() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.Welcome,
    });
    this.generateAgenda('welcome_and_purpose').subscribe({
      next: (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          return;
        }

        const owner: Profile | undefined = data.attendees['MeetingOwner'];
        delete data.attendees['MeetingOwner'];
        const attendees = Object.values<Profile>(data.attendees).map((d) => ({
          ...d,
          IsOwner: d?.auth_user_id === owner?.Id,
        }));

        this.updateRunnerState({
          activeProcess: null,
          agenda: {
            agenda_intervals: data.agenda_intervals,
            attendeesObject: data.attendees,
            attendees,
            meeting_link: data.meeting_link,
            meeting_location: data.meeting_location,
            meeting_start_datetime: data.meeting_start_datetime,
            meeting_title: data.meeting_title,
            owner,
            data: {
              welcome_and_purpose: data.data,
              welcome_and_purpose_duration:
                data.agenda_intervals.welcome_and_purpose_interval,
            },
          },
        });
        this.getReports();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  getReports() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.ReportAndUpdate,
    });

    this.generateAgenda('reports_and_update').subscribe({
      next: (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          return;
        }

        this.updateRunnerState({
          activeProcess: null,
          agenda: {
            data: {
              reports_and_update: data.data,
              reports_and_update_duration:
                data.agenda_intervals.reports_and_update_interval,
            },
          },
        });
        this.getActionUpdates();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  getActionUpdates() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.ActionItems,
    });

    this.generateAgenda('action_items_update').subscribe({
      next: (data: any) => {
        if (!data.success) {
          this.toastr.error(data.message);
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          return;
        }

        this.updateRunnerState({
          activeProcess: null,
          agenda: {
            data: {
              action_items_update: data.data,
              action_items_update_duration:
                data.agenda_intervals.action_items_update_interval,
            },
          },
        });
        this.getDiscussions();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  getDiscussions() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.DiscusionAndDecisions,
    });

    this.generateAgenda('discussions_and_decisions').subscribe({
      next: (data: any) => {
        if (!data.success) {
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          this.toastr.error(data.message);
          return;
        }

        this.updateRunnerState({
          activeProcess: null,
          agenda: {
            data: {
              discussions_and_decisions: data.data,
              discussions_and_decisions_duration:
                data.agenda_intervals.discussions_and_decisions_interval,
            },
          },
        });
        this.getActionAssignments();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  getActionAssignments() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.ActionItemsAssignment,
    });

    this.generateAgenda('action_items_assignments').subscribe({
      next: (data: any) => {
        if (!data.success) {
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          this.toastr.error(data.message);
          return;
        }

        this.updateRunnerState({
          activeProcess: null,
          agenda: {
            data: {
              action_items_assignments: data.data,
              action_items_assignments_duration:
                data.agenda_intervals.action_items_assignments_interval,
            },
          },
        });
        this.getSummary();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  getSummary() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.Summary,
    });
    this.generateAgenda('summary').subscribe({
      next: (data: any) => {
        if (!data.success) {
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          this.toastr.error(data.message);
          return;
        }

        this.updateRunnerState({
          activeProcess: null,
          agenda: {
            data: {
              summary: data.data,
              summary_duration: data.agenda_intervals.summary_interval,
            },
          },
        });
        this.getNextSteps();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  getNextSteps() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.NextSteps,
    });
    this.generateAgenda('next_steps').subscribe({
      next: (data: any) => {
        if (!data.success) {
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          this.toastr.error(data.message);
          return;
        }

        let next_steps = data.data;
        if (typeof next_steps.next_steps === 'string') {
          try {
            next_steps = { next_steps: JSON.parse(next_steps.next_steps) };
          } catch (error) {
            console.log(error);
          }
        }

        this.updateRunnerState({
          activeProcess: null,
          agenda: {
            data: {
              next_steps,
              next_steps_duration: data.agenda_intervals.next_steps_interval,
            },
          },
        });
        this.getQAClosing();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  getQAClosing() {
    this.updateRunnerState({
      activeProcess: AgendaRunnerProcess.QAClosing,
    });

    this.generateAgenda('qa_closing').subscribe({
      next: (data: any) => {
        this.startPreAgenda.next(false);
        if (!data.success) {
          this.updateRunnerState({
            activeProcess: null,
            status: AgendaRunnerStatus.Stopped,
          });
          this.toastr.error(data.message);
          return;
        }

        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Completed,
          agenda: {
            data: {
              qa_closing: data.data,
              qa_closing_duration: data.agenda_intervals.qa_closing_interval,
            },
          },
        });
        this.updateMeetingAgenda();
      },
      error: (err) => {
        this.updateRunnerState({
          activeProcess: null,
          status: AgendaRunnerStatus.Stopped,
        });
        this.runnerAbort$.next();
        this.runnerAbort$.complete();
        this.startPreAgenda.next(false);
        this.toastr.error(httpErrorMessage(err));
      },
    });
  }

  updateMeetingAgenda() {
    const state = this.agendaRunnerState.value;
    if (!state || !state.rtcMeetingID || !state.request) return;
    this.http
      .post(
        `${environment.AI_BASE_URL}/calendar/update-meeting-creation-agenda/${state.rtcMeetingID}?temporary_meeting_id=${state.request?.temporary_meeting_id}`,
        { temporary_meeting_id: state.request?.temporary_meeting_id }
      )
      .subscribe({
        next: async (res: any) => {
          this.clearRunnerState();
        },
        error: (err: any) => {},
      });
  }
}
