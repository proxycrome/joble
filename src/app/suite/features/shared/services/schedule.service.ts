import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { ISchedule, sheduleModal } from '../models/project/schedule.model';
import { BaseUrlService } from './base-url.service';

@Injectable({
  providedIn: 'root',
})
export class ScheduleService {
  private API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  addSchedule(payload: sheduleModal[]): Observable<unknown> {
    return this.http.post<any>(
      this.API_BASE_URL + '/Calender/AddPersonalSchedule',
      payload
    );
  }

  updateSchedule(payload: sheduleModal[]): Observable<unknown> {
    return this.http.put<any>(
      this.API_BASE_URL + '/Calender/Personal/UpdateSchedule',
      payload
    );
  }

  getSchedules(userId: string): Observable<ISchedule[]> {
    return this.http
      .get<any>(`${this.API_BASE_URL}/Calender/GetPersonalSchedule/${userId}`)
      .pipe(
        map((result) => result.Data as any[]),
        map((data) => data.filter((rec) => !!rec)),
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
}
