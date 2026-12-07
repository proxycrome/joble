import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ScheduleMessageComponent } from '../components/chat/modals/schedule-message/schedule-message.component';
import { Observable } from 'rxjs';
import { ScheduledMessageModel } from '../models/chat/message-schedule';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environments';

@Injectable({
  providedIn: 'root',
})
export class ScheduleMessageService {
  API = `${environment.chatBase}api`;
  constructor(private dialog: MatDialog, private http: HttpClient) {}

  openSchedule(data: any): Observable<any> {
    const dialog = this.dialog.open(ScheduleMessageComponent, {
      data,
      disableClose: true,
      role: 'dialog',
      panelClass: ['zt-mat-dialog'],
    });

    return dialog.afterClosed();
  }

  createSchedule(request: ScheduledMessageModel) {
    return this.http.post<ScheduledMessageModel>(
      `${this.API}/message-schedule`,
      request
    );
  }

  getSchedules() {
    return this.http.get<ScheduledMessageModel[]>(
      `${this.API}/message-schedule`
    );
  }

  updateSchedule(id: string, request: ScheduledMessageModel) {
    return this.http.patch<ScheduledMessageModel>(
      `${this.API}/message-schedule/edit/${id}`,
      request
    );
  }

  deleteSchedule(id: string) {
    return this.http.delete<void>(`${this.API}/message-schedule/${id}`);
  }
}
