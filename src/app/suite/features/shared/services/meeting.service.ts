import {
  IMeeting,
  IMeetingNotificationPrompt,
  ITeamMember,
  ProposeNewDateAndTimeForMeetingRequest,
  acceptorrejectPayload,
  IExternalMeeting,
  bookExternalMeeting,
  RescheduleBookedExternalMeeting,
  responseParams,
  BookedExternalMeeting,
  AcceptOrRejectNewProposedDateOrTimeRequest,
  UpdateOrRescheduleSubsequentMeetingRequest,
  UpdateExternalBookedMeetingPayload,
  LockOrUnLockExternalBookingPayload,
  UploadDocumentPayload,
  ExternalMeetingResponse,
} from './../models/project/meeting.model';
import {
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
import { CookieService } from 'ngx-cookie-service';
import { QueryResponse } from '../models/base/query-results.modet';
import { ColorUtil } from 'src/app/utils/color.util';
import { AISkillSuggestion } from '../models/ai-models';
import {
  MeetingNote,
  MeetingNoteEmailRequest,
  SkillSuggestion,
} from '../models/meeting';

@Injectable({
  providedIn: 'root',
})
export class MeetingService {
  API_BASE_URL = 'api';
  userId: string = '';
  private unsubscribe$: Subject<void> = new Subject();

  constructor(
    @Inject(JOBPRO_MEETING_BASE_URL_TOKEN) private meetingBaseURL: string,
    private http: HttpClient,
    private httpUtils: HttpUtilService,
    private $base: BaseUrlService,
    private store: Store,
    private cookie: CookieService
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
      {
        id: 'Weekly',
        title: 'Weekly',
      },
      {
        id: 'Monthly',
        title: 'Monthly',
      },
      {
        id: 'Yearly',
        title: 'Yearly',
      },
      // {
      //   id: 'custom',
      //   title: 'Custom Time',
      // },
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

  createPreAgenda(endpoint: any, data: any, headers: any) {
    // return this.http
    //   .post<any[]>(this.$base.AI_BASE_URL + endpoint, data, headers)
    return this.http.post<any[]>(this.$base.AI_BASE_URL + endpoint, data);
  }

  postAIData(endpoint: any, data: any) {
    return this.http.post<any[]>(this.$base.AI_BASE_URL + endpoint, data);
  }

  postJobIDData(endpoint: any, data: any) {
    return this.http.post<any[]>(this.$base.JOBID_BASE_URL + endpoint, data);
  }

  getAIData<T>(endpoint: any) {
    return this.http
      .get<T>(this.$base.AI_BASE_URL + endpoint)
      .pipe(shareReplay());
  }

  getMeetingNotificatonTime(): Observable<IMeetingNotificationTime[]> {
    return of([
      {
        value: 30,
        title: '30 mins',
      },
      {
        value: 45,
        title: '45 mins',
      },
      {
        value: 60,
        title: '1 hour',
      },
      {
        value: 1440,
        title: '1 day',
      },
      // {
      //   value: 0,
      //   title: 'Custom Time',
      // },
    ]);
  }

  getMeetingNotificatonPrompt(): Observable<IMeetingNotificationPrompt[]> {
    return of([
      {
        id: 'before',
        value: 'before',
      },
      {
        id: 'after',
        value: 'after',
      },
    ]);
  }

  getTriggers(userId: string) {
    return this.http.get(
      `${this.API_BASE_URL}/ProjectTrigger/GetTriggersByUserId/${userId}`
    );
  }

  postData(endpoint: any, data: any): Promise<any> {
    return this.http.post(this.API_BASE_URL + endpoint, data).toPromise();
  }

  getRecentMeetings(userId: string) {
    return this.http.get(
      `${this.API_BASE_URL}/calender/get_user_most_recent_meetings?UserId=${userId}`
    );
  }

  getMeetings(userId: string, queryParams?: IMeetingQueryParam) {
    const { dailyDate, endDate, startDate } = queryParams
      ? queryParams
      : new IMeetingQueryParam();
    return this.http
      .get<any>(
        `${
          this.API_BASE_URL
        }/Calender/get_user_meetings?UserId=${userId}&StartDate=${
          startDate || ''
        }&EndDate=${endDate || ''}&DailyDate=${dailyDate || ''}`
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
        // map((data) =>
        //   data.sort(
        //     (a: any, b: any) =>
        //       new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime()
        //   )
        // ),
        // map((data) => data.reverse()),
        catchError(() => of([] as IMeeting[]))
      );
  }

  getAllMeetings(
    userId: string,
    userIds: string[],
    queryParams?: IMeetingQueryParam
  ) {
    const { dailyDate, endDate, startDate } = queryParams
      ? queryParams
      : new IMeetingQueryParam();
    return this.http
      .post<any>(`${this.API_BASE_URL}/Calender/getallmeetings`, {
        StartDate: startDate,
        EndDate: endDate,
        DailyDate: dailyDate,
        UserIds: [...userIds, userId],
      })
      .pipe(
        map((result) => {
          const meetings = Object.entries(result.Data).flatMap(
            ([Profile, userEvents]) =>
              (userEvents as any).map((event: any) => {
                let Color: string | undefined;
                let LightColor: string | undefined;

                if (userId !== Profile) {
                  Color = ColorUtil.uuidToHexColor(Profile);
                  LightColor = ColorUtil.lightenHexColor(Color, 50);
                }

                return {
                  ...event,
                  Profile,
                  Color,
                  LightColor,
                };
              })
          );
          return meetings as IMeeting[];
        }),
        // map((result) => result.Data as IMeeting[]),
        map((data) => data.filter((rec) => !!rec)),
        map((data) =>
          data.map(
            (rec) =>
              ({
                ...rec,
                MeetLink: `${this.meetingBaseURL}/${rec.MeetingId}`,
              } as IMeeting)
          )
        ),
        // map((data) =>
        //   data.sort(
        //     (a: any, b: any) =>
        //       new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime()
        //   )
        // ),
        // map((data) => data.reverse()),
        catchError(() => of([] as IMeeting[]))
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

  getPostMeetingEfficiency(payload: any): Observable<IMeeting> {
    return this.http
      .post<any>(
        this.$base.AI_BASE_URL + '/calendar/post-meeting-skill-match',
        payload
      )
      .pipe(shareReplay());
  }

  getSuggestedSkills(
    payload: any
  ): Observable<{ data: { skill_relevance: AISkillSuggestion[] } }> {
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
  getMeetingAgenda(payload: any): Observable<IMeeting> {
    return this.http
      .post<any>(
        this.$base.AI_BASE_URL +
          '/calendar/generated-meeting-agenda-with-skills',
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
      ResponseType: payload.ResponseType,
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
      `${this.API_BASE_URL}/Calender/DeleteMeeting/${meetingId}`,
      {
        UserId: userId,
        Message: message,
        Token: this.cookie.get('token') ?? '',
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

  getExternalMeetingbyId(id: string) {
    return this.http
      .get<QueryResponse<ExternalMeetingResponse>>(
        `${this.API_BASE_URL}/calender/getexternalmeetingbyid/${id}`
      )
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

  getBookedExternalMeetingById(id: string) {
    return this.http
      .get<QueryResponse<BookedExternalMeeting>>(
        `${this.API_BASE_URL}/calender/getbookedexternalmeetingbyid/${id}`
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  getBookedExternalMeetingByUserid(
    userid: string
  ): Observable<QueryResponse<BookedExternalMeeting[]>> {
    return this.http
      .get<any>(
        `${this.API_BASE_URL}/calender/getbookedexternalmeetingsbyuserid/${userid}`
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  rescheduleExternalBookedMeeting(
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

  proposeNewDateAndTimeForMeeting(
    payload: ProposeNewDateAndTimeForMeetingRequest
  ): Observable<any> {
    return this.http.put<any>(
      `${this.API_BASE_URL}/calender/proposenewdateandtimeformeeting`,
      payload
    );
  }

  deleteDocument(request: {
    MeetingId: string;
    FileName: string;
    SubsequentMeetingId?: string;
    ReoccuringDeleteOptions?: number;
  }) {
    const options = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
      body: request,
    };

    return this.http.delete<any>(
      `${this.API_BASE_URL}/calender/deletedocument`,
      options
    );
  }

  AcceptOrRejectNewProposedDateOrTime(
    payload: AcceptOrRejectNewProposedDateOrTimeRequest
  ) {
    return this.http.put<any>(
      `${this.API_BASE_URL}/calender/acceptorrejectproposeddateandtime`,
      payload
    );
  }

  updateOrRescheduleSubsequentMeeting(
    payload: UpdateOrRescheduleSubsequentMeetingRequest
  ): Observable<IMeeting> {
    return this.http
      .put<any>(
        `${this.API_BASE_URL}/calender/updateorreschedulesubsequentmeeting`,
        payload
      )
      .pipe(map((result) => result?.Data));
  }

  updateBookedExternalMeeting(payload: UpdateExternalBookedMeetingPayload) {
    return this.http.put<QueryResponse<boolean>>(
      `${this.API_BASE_URL}/calender/updatebookedexternalmeeting`,
      payload
    );
  }

  lockOrUnLockExternalBooking(payload: LockOrUnLockExternalBookingPayload) {
    return this.http.post<QueryResponse<boolean>>(
      `${this.API_BASE_URL}/calender/lockorunlockselecteddateforexternalbooking`,
      payload
    );
  }

  getMeetingNotes({
    rtcMeetingId,
    subsequentMeetingId,
    userId,
  }: {
    rtcMeetingId: string;
    subsequentMeetingId?: string;
    userId: string;
  }) {
    const params: any = {
      retMeetingId: rtcMeetingId,
      userId,
    };
    if (subsequentMeetingId) {
      params['subSequentMeetingId'] = subsequentMeetingId;
    }
    return this.http.get<QueryResponse<MeetingNote[]>>(
      `${this.API_BASE_URL}/calender/getmeetingnotes`,
      { params }
    );
  }

  uploadDocument(payload: UploadDocumentPayload) {
    const formdata = new FormData();
    formdata.append('MeetingId', payload.MeetingId);
    if (payload.SubsequentMeetingId) {
      formdata.append('SubsequentMeetingId', payload.SubsequentMeetingId);
    }
    if (payload.ReoccuringDeleteOptions) {
      formdata.append(
        'ReoccuringDeleteOptions',
        `${payload.ReoccuringDeleteOptions}`
      );
    }
    for (const file of payload.Files) {
      formdata.append('Files', file, file.name);
    }

    return this.http.post(
      `${this.API_BASE_URL}/calender/uploaddocument`,
      formdata
    );
  }

  downloadMeetingNote(meetingNoteId: string) {
    return this.http.get(
      `${this.API_BASE_URL}/calender/downloadmeetingnotesaspdf/${meetingNoteId}`,
      { responseType: 'blob' }
    );
  }

  sendMeetingNoteAsEmail(request: MeetingNoteEmailRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/calender/sendmeetingnotesasemail`,
      request
    );
  }

  getSkillSuggestions(meetingId: string) {
    return this.http.get<QueryResponse<SkillSuggestion>>(
      `${this.API_BASE_URL}/meetingskills/suggestions/${meetingId}`
    );
  }

  saveSkillSuggestion(request: SkillSuggestion) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/meetingskills/suggestions`,
      request
    );
  }
}
