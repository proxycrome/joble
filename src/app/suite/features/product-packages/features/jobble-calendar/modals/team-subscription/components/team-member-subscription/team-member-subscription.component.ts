import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ITeamMember } from 'src/app/suite/features/shared/models/project/meeting.model';
import { environment } from 'src/environments/environments';
import { FormsModule } from '@angular/forms';
import { ColorUtil } from 'src/app/utils/color.util';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { Store } from '@ngrx/store';
import * as TeamMemberCalendarSubscriptionStore from '@store/team-member-calendar-subscription.store';
import { TeamMemberCalendarSubscription } from 'src/app/suite/features/shared/models/calendar';

@Component({
  selector: 'app-team-member-subscription',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './team-member-subscription.component.html',
  styleUrls: ['./team-member-subscription.component.scss'],
})
export class TeamMemberSubscriptionComponent implements OnInit {
  @Input({ required: true }) member!: TeamMemberModel;
  @Output() subscriptionChanged = new EventEmitter<boolean>();

  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public color = '#ffffff';
  public subscription?: TeamMemberCalendarSubscription;

  constructor(private readonly store: Store) {}

  public ngOnInit(): void {
    this.color = ColorUtil.uuidToHexColor(this.member.Id);
    this.store
      .select(
        TeamMemberCalendarSubscriptionStore.selectTeamMemberCalendarSubscriptionById(
          this.member.Id
        )
      )
      .subscribe((subscription) => {
        this.subscription = subscription;
        if (subscription) {
          this.color = subscription.Color;
        }
      });
  }

  get isSubscribed(): boolean {
    return !!this.subscription;
  }

  get labelText(): string {
    return this.isSubscribed ? 'Unsubscribe' : 'Subscribe';
  }

  toggleSubscription() {
    this.subscriptionChanged.emit(!this.isSubscribed);
    if (this.isSubscribed) {
      this.store.dispatch(
        TeamMemberCalendarSubscriptionStore.unSubscribeFromCalendar({
          Id: this.member.Id,
        })
      );
    } else {
      this.store.dispatch(
        TeamMemberCalendarSubscriptionStore.subscribeToCalendar({
          subscription: {
            Color: this.color,
            Id: this.member.Id,
            Profile: this.member,
          },
        })
      );
    }
  }

  onColorChange() {
    if (this.subscription) {
      this.store.dispatch(
        TeamMemberCalendarSubscriptionStore.updateSubscription({
          update: { id: this.subscription.Id, changes: { Color: this.color } },
        })
      );
    }
  }
}
