import { Component, Inject, LOCALE_ID } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil, switchMap, map } from 'rxjs';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import * as AuthActions from '@store/auth.store';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import {
  JpCalendarEvent,
  JpCalendarView,
} from '../../../../../shared/models/calendar/calendar-view.model';
import { ITeamMember } from 'src/app/suite/features/shared/models/project/meeting.model';
import { Clipboard } from '@angular/cdk/clipboard';
import { Location } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environments';
import * as moment from 'moment';

@Component({
  selector: 'app-todos-calendar-view',
  templateUrl: './todos-calendar-view.component.html',
  styleUrls: ['./todos-calendar-view.component.scss'],
})
export class TodosCalendarViewComponent {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly view: JpCalendarView = JpCalendarView.Month;

  todos$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
    takeUntil(this.unsubscribe$),
    switchMap((comp) => this.todoService.fetchTodosByUserId(comp?.user.Id)),
    map((resp) => resp.Data as TodoModel[]),
    map((data) =>
      data.map((meta) => {
        const Members = meta?.Members?.map((user: ITeamMember) => ({
          ...user,
          email: user.Email,
          photoURL: user.ProfilePictureUrl,
          name:
            user.FirstName && user.LastName
              ? `${user.FirstName} ${user.LastName}`
              : user.Email || 'N/A',
          avatarText:
            user.FirstName && user.LastName
              ? `${user.FirstName?.slice(0, 1)}${user.LastName?.slice(0, 1)}`
              : 'N/A',
        }));
        const daysLeft = this.calculateDayBeforeDue(meta.EndDate);
        const projectName = (meta as any)?.projectMgmt_Project?.Name;
        const endDate =
          daysLeft > 1
            ? moment(meta.StartDate).endOf('day')
            : new Date(meta.EndDate);
        return {
          id: meta.Id,
          start: new Date(meta.StartDate),
          end: endDate,
          title: meta.TodoSummary || 'N/A',
          isClickable: true,
          isDisabled: false,
          draggable: false,
          resizable: {
            beforeStart: true,
            afterEnd: true,
          },
          meta: {
            ...meta,
            Members,
            daysLeftText: this.getDayLeftText(daysLeft),
            Status: daysLeft < 0 ? 'Overdue' : meta.Status,
            daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
            DueDate: meta.EndDate,
            projectName,
            subtitle: `${meta.TodoId} - ${meta.TodoName}`,
          },
        } as JpCalendarEvent;
      })
    )
  );

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    private store: Store,
    private todoService: TodoService,
    private location: Location,
    private clipboard: Clipboard,
    private toastr: ToastrService
  ) {}

  goBack() {
    this.location.back();
  }

  copyMeetingLink(link: string) {
    if (link) {
      this.clipboard.copy(link);
      this.toastr.info('Link copied to clipboard');
    }
  }

  private calculateDayBeforeDue(dueDate: Date) {
    return moment(dueDate).diff(moment());
  }

  private getDayLeftText(daysLeft: number) {
    if (daysLeft == 1) return '1 day left';
    else if (daysLeft == 0) return 'Today left';
    else if (daysLeft < 0) return 'Overdue';
    return `${daysLeft} days left`;
  }
}
