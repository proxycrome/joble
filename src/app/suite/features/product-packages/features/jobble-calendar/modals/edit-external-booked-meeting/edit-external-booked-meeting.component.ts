import {
  Component,
  ElementRef,
  Inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { AsyncPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { BookedExternalMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { Store } from '@ngrx/store';
import {
  selectAllTeamMembers,
  selectAllTeamMembersByEmails,
} from '@store/team-member.store';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TeamMemberCardComponent } from './team-member-card/team-member-card.component';
import { environment } from 'src/environments/environments';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { selectCurrentUserCompany } from '@store/auth.store';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { updateMeeting } from '@store/meeting.store';
import { SharedAvatarModule } from '../../../../../shared/shared-avatar.module';
import { CalendarPickerSingleComponent } from '../../../../../shared/components/calendar/calendar-picker-single/calendar-picker-single.component';
import moment from 'moment';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';

interface ChipOption {
  photo?: string;
  avatar?: string;
  id: string;
  value: string;
}

@Component({
  selector: 'app-edit-external-booked-meeting',
  standalone: true,
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    NgFor,
    NgIf,
    AsyncPipe,
    TeamMemberCardComponent,
    MatProgressSpinnerModule,
    SharedAvatarModule,
    CalendarPickerSingleComponent,
    DatePipe,
  ],
  templateUrl: './edit-external-booked-meeting.component.html',
  styleUrls: ['./edit-external-booked-meeting.component.scss'],
})
export class EditExternalBookedMeetingComponent implements OnInit {
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;
  public members: TeamMemberModel[] = [];
  public teamMembers$ = this.store.select(selectAllTeamMembers);
  public options: TeamMemberModel[] = [];
  public filteredOptions: TeamMemberModel[] = [];
  public selectedTeamMembers$ = new BehaviorSubject<TeamMemberModel[]>([]);
  public inputControl = new FormControl('');
  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public processing = false;
  public tenant = '';
  public selectedDate = new Date();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: BookedExternalMeeting,
    public dialogRef: MatDialogRef<EditExternalBookedMeetingComponent>,
    public store: Store,
    public meetingService: MeetingService,
    private toastr: ToastrService,
    private calendarService: CalendarDateService
  ) {}

  ngOnInit(): void {
    const emails = (this.data.GuestEmails || '')
      .split(',')
      .map((d) => d.toLowerCase());
    const members = [...this.data.InternalMembers].filter(
      (member) => !emails.includes(member.Email.toLowerCase())
    );
    this.selectedDate = new Date(this.data.SelectedDateAndTime);
    this.store
      .select(selectAllTeamMembersByEmails(members.map((d) => d.Email)))
      .subscribe((member) => {
        this.selectedTeamMembers$.next(members);
      });
    this.store.select(selectCurrentUserCompany).subscribe((company) => {
      this.tenant = company?.tenant.Subdomain;
      console.log(this.tenant);
    });

    combineLatest([this.teamMembers$, this.selectedTeamMembers$]).subscribe(
      ([members, selected]) => {
        this.options = members.filter(
          (member) =>
            !selected.find((d) => d.Id === member.Id) &&
            !emails.includes(member.Email.toLowerCase()) &&
            this.data.ExternalMeeting.CreatedBy !== member.Id
        );
        this.filteredOptions = this.options.slice();
      }
    );
  }

  selectTeamMember(event: MatAutocompleteSelectedEvent) {
    const member = event.option.value;
    const members = this.selectedTeamMembers$.value;
    this.selectedTeamMembers$.next([...members, member]);
    this.inputControl.patchValue('');
  }

  filter(): void {
    const filterValue = this.input.nativeElement.value.toLowerCase();
    this.filteredOptions = this.options.filter((o) => {
      const index = `${o.FirstName ?? ''} ${o.LastName ?? ''} ${o.Email}`;

      return index.toLowerCase().includes(filterValue);
    });
  }

  close() {
    this.dialogRef.close();
  }

  save() {
    if (this.processing) return;

    this.processing = true;
    const members = this.selectedTeamMembers$.value;
    this.meetingService
      .updateBookedExternalMeeting({
        BookedExternalMeetingId: this.data.Id,
        DurationInMinutes: this.data.DurationInMinutes,
        ExternalMemberEmails: [],
        InternalMemberIds: members.map((d) => d.Id),
        SelectedDateAndTime: moment(this.selectedDate).format(
          ISO_DATETIME_FORMAT
        ),
        SubDomain: this.tenant,
      })
      .subscribe({
        next: (response) => {
          this.processing = false;
          if (response.Data) {
            this.store.dispatch(
              updateMeeting({
                update: {
                  id: this.data.Id,
                  changes: {
                    InternalMembers: members,
                    SelectedDateAndTime: this.selectedDate,
                  } as any,
                },
              })
            );
            this.calendarService.newmeetingsubject.next(true);
            this.close();
          } else {
            this.toastr.error(response.ResponseMessage, 'Oops');
          }
        },
        error: (err) => {
          this.processing = false;
          this.toastr.error(httpErrorMessage(err), 'Oops');
        },
      });
  }

  remove(member: TeamMemberModel) {
    const members = this.selectedTeamMembers$.value;
    const index = members.findIndex((d) => d.Id === member.Id);
    members.splice(index, 1);
    this.selectedTeamMembers$.next(members);
  }

  reset() {
    this.inputControl.patchValue('');
  }

  setSelectedDate(date: any) {
    this.selectedDate = date;
  }

  get endDate() {
    return moment(this.selectedDate)
      .add(this.data.DurationInMinutes, 'minutes')
      .toDate();
  }
}
