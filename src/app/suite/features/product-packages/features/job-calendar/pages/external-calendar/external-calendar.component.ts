import {
  Component,
  Inject,
  Input,
  LOCALE_ID,
  SimpleChanges,
} from "@angular/core";
import { Router } from "@angular/router";
import * as moment from "moment";
import { startWith, map, Subject, takeUntil, of, Observable } from "rxjs";
import { getRandomColor } from "src/app/suite/features/shared/helpers/functions.helpers";
import {
  JpCalendarEvent,
  JpCalendarView,
} from "src/app/suite/features/shared/models/calendar/calendar-view.model";
import { MeetingService } from "src/app/suite/features/shared/services/meeting.service";

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  photoURL: string;
  color: string;
  selected: boolean;
  avatarText: string;
}

@Component({
  selector: "app-external-calendar",
  templateUrl: "./external-calendar.component.html",
  styleUrls: ["./external-calendar.component.scss"],
})
export class ExternalCalendarComponent {
  private unsubscribe$: Subject<void> = new Subject();
  allCalender$!: Observable<any>;
  goDate!: Date;
  view: JpCalendarView = JpCalendarView.Day;
  @Input() meetings: any = [];
  @Input() type: string = "Personal";

  userTenantTeamMembers$ = this.member$.getTeamMembers().pipe(
    map((data) =>
      data.map(
        (user) =>
          ({
            ...user,
            id: user.Id,
            email: user.Email,
            name: `${user.FirstName} ${user.LastName}`,
            photoURL: user.ProfilePictureUrl,
            color: getRandomColor()[0],
            selected: true,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
              0,
              1
            )}`,
          } as MeetingTeamMember)
      )
    )
  );
  userId: any;
  colors!: string[];
  userTeamMembers: any;
  originalUserTeamMembers: any;
  listLoading: boolean = false;
  externalCalender: any = [];
  color: any = {
    primary: "#d8edff",
    secondary: "",
  };

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    private member$: MeetingService,
    private router: Router
  ) {
    this.userTenantTeamMembers$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => {
        if (el.length) {
          (this.userTeamMembers = el),
            (this.originalUserTeamMembers = el),
            (this.listLoading = false),
            this.setExternalCalender(this.meetings);
        }
      });
  }

  private calculateDayBeforeDue(dueDate: Date) {
    return moment(dueDate).diff(moment());
  }

  private getDayLeftText(daysLeft: number) {
    if (daysLeft == 1) return "1 day left";
    else if (daysLeft == 0) return "Today left";
    else if (daysLeft < 0) return "Overdue";
    return `${daysLeft} days left`;
  }

  private addHours(date: Date, hours: number) {
    date.setHours(date.getHours() + hours);
    return date;
  }

  gotoday(event: any) {
    this.goDate = event.date;
  }

  getInitials(text: any) {
    return `${text.FirstName.slice(0, 1)}${text.LastName.slice(0, 1)}`;
  }

  ngOnInit(): void {
    // this.member$.getAllExternalMeeting().pipe(takeUntil(this.unsubscribe$))
    // .subscribe((el: any) => this.setExternalCalender(el))
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["type"].currentValue) {
      this.type = changes["type"].currentValue;
    }
  }

  onViewChanged(view: JpCalendarView) {
    this.view = view;
  }

  setExternalCalender(external: any) {
    this.externalCalender = external.Data.map((meta: any) => {
      const daysLeft = this.calculateDayBeforeDue(
        meta.ExternalMeeting.MeetingEndDateRange
      );
      const projectName = (meta as any)?.projectMgmt_Project?.Name;
      const endDate =
        daysLeft > 1
          ? moment(meta.ExternalMeeting.MeetingStartDateRange).add(1, "hour")
          : this.addHours(new Date(meta.ExternalMeeting.StartDate), 1);

      return {
        id: meta.ExternalMeeting.Id,
        start: new Date(meta.ExternalMeeting.MeetingStartDateRange),
        end: endDate,
        title: meta.ExternalMeeting.MeetingName || "N/A",
        isClickable: true,
        type: "external",
        userColor: this.getUserColor(meta.CreatedBy.Id) || "",
        color: this.color,
        selected: this.isSelected(meta.CreatedBy.Id),
        isDisabled: false,
        draggable: false,
        resizable: {
          beforeStart: true,
          afterEnd: true,
        },
        meta: {
          ...meta,
          daysLeftText: this.getDayLeftText(daysLeft),
          Status: daysLeft < 0 ? "Overdue" : meta.ExternalMeeting.Status,
          daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
          DueDate: meta.ExternalMeeting.MeetingEndDateRange,
          projectName,
          subtitle: `${meta.ExternalMeeting.Description}`,
        },
      } as JpCalendarEvent;
    });

    this.allCalender$ = of([...this.externalCalender]);
  }

  getUserColor(id: string) {
    let user = this.originalUserTeamMembers.find((e: any) => e.id == id);
    return user ? user.color : null;
  }

  isSelected(id: string) {
    let user = this.userTeamMembers.find((e: any) => e.id == id);
    return user ? user.selected : true;
  }

  selectUser(bool: boolean, user: any) {
    user.selected = bool;
    this.setExternalCalender(this.meetings);
  }

  searchUser(search: string) {
    this.userTeamMembers = this.originalUserTeamMembers;
    if (search) {
      this.userTeamMembers = this.userTeamMembers.filter(
        (el: any) =>
          el.name.toLowerCase().includes(search.toLowerCase()) ||
          el.email.toLowerCase().includes(search.toLowerCase())
      );
      return;
    }
  }

  searchUpdate(search: string) {}

  viewAll() {
    this.router.navigate(["/booking/all"], {
      queryParams: { type: this.type },
    });
    // window.open(link, '_blank')
  }
}
