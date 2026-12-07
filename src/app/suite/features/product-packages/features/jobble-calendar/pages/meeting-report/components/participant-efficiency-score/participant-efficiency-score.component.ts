import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { Icons } from './data';

@Component({
  selector: 'app-participant-efficiency-score',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './participant-efficiency-score.component.html',
  styleUrls: ['./participant-efficiency-score.component.scss'],
})
export class ParticipantEfficiencyScoreComponent implements OnInit {
  public createdAt = new Date();
  public user?: {
    FirstName: string;
    LastName: string;
    ProfilePictureUrl: string;
  };
  public readonly Icons = Icons;

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    this.store.select(selectCurrentUser).subscribe((user) => {
      if (user) {
        this.user = user.userProfile;
      }
    });
  }
}
