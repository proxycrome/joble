import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';

interface IMeeetingMenu {
  id: string;
  title: string;
  description: string;
  imgSrc: string;
  route: string;
  imgHeight: number;
  imgWidth: number;
}

@Component({
  selector: 'app-meeting-selection',
  templateUrl: './meeting-selection.component.html',
  styleUrls: ['./meeting-selection.component.scss'],
})
export class MeetingSelectionComponent {
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;

  readonly INTERNAL_MEETING_VALUE = 'Internal';
  readonly EXTERNAL_MEETING_VALUE = 'External';
  readonly MEETING_OPTIONS = [
    {
      label: 'Internal',
      value: this.INTERNAL_MEETING_VALUE,
    },
    {
      label: 'External',
      value: this.EXTERNAL_MEETING_VALUE,
    },
  ];

  selectedOption = this.INTERNAL_MEETING_VALUE;

  readonly INTERNAL_MEETING_OPTION: IMeeetingMenu[] = [
    {
      id: 'Internal Meeting',
      title: 'Internal Meeting',
      description: 'A meeting with just you and your teammembers',
      imgSrc: `${this.imgBaseUrl}job-calendar/internal-meeting.png`,
      imgHeight: 144,
      imgWidth: 192,
      route: `create-meeting`,
    },
  ];

  readonly EXTERNAL_MEETING_OPTION: IMeeetingMenu[] = [
    {
      id: 'One-on-One',
      title: 'One-on-One',
      description: 'An invitee can pick a time to meet with you',
      imgSrc: `${this.imgBaseUrl}job-calendar/one-on-one-meetings.png`,
      imgHeight: 156,
      imgWidth: 195,
      route: `create-external-meeting`,
    },
    {
      id: 'Round Robin',
      title: 'Round Robin',
      description:
        'Multiple hosts meeting with hosts taking turns according to arrangements and availability',
      imgSrc: `${this.imgBaseUrl}job-calendar/round-robin.png`,
      imgHeight: 157,
      imgWidth: 152,
      route: ``,
    },
    {
      id: 'Group',
      title: 'Group',
      description:
        'Multiple invitees meeting you at the same or different times',
      imgSrc: `${this.imgBaseUrl}job-calendar/group-meeting.png`,
      imgHeight: 135,
      imgWidth: 180,
      route: ``,
    },
  ];

  selectedMenu = this.INTERNAL_MEETING_OPTION[0];

  constructor(public dialogRef: MatDialogRef<MeetingSelectionComponent>) {}

  setSelectedOption(option: string) {
    if (option === this.INTERNAL_MEETING_VALUE) {
      this.selectedMenu = this.INTERNAL_MEETING_OPTION[0];
    } else {
      this.selectedMenu = this.EXTERNAL_MEETING_OPTION[0];
    }
    this.selectedOption = option;
  }

  setSelectedMenu(menu: IMeeetingMenu) {
    this.selectedMenu = menu;
  }

  goToMenu(event: Event, menu: IMeeetingMenu) {
    event?.stopPropagation();
    this.setSelectedMenu(menu);
    this.closeDialog(this.selectedMenu.route);
  }

  trackFnBy(index: number) {
    return index;
  }

  closeDialog(route?: string) {
    this.dialogRef.close(route);
  }
}
