import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule, NgFor } from '@angular/common';
import { environment } from 'src/environments/environments';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ITeamMember } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingAttendeeComponent } from './components/meeting-attendee/meeting-attendee.component';

@Component({
  selector: 'app-meeting-attendees',
  standalone: true,
  imports: [FormElementsModule, NgFor, MeetingAttendeeComponent],
  templateUrl: './meeting-attendees.component.html',
  styleUrls: ['./meeting-attendees.component.scss'],
})
export class MeetingAttendeesComponent implements OnInit {
  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public members: ITeamMember[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: ITeamMember[],
    private dialogRef: MatDialogRef<MeetingAttendeesComponent>
  ) {}

  ngOnInit(): void {
    this.members = this.data ?? [];
  }

  close() {
    this.dialogRef.close();
  }

  search(term: string) {
    this.members = (this.data ?? []).filter((member) => {
      const indexed = `${member.FirstName ?? ''} ${member.LastName ?? ''} ${
        member.Email ?? ''
      }`
        .trim()
        .toLowerCase();

      return indexed.includes(term.toLowerCase());
    });
  }
}
