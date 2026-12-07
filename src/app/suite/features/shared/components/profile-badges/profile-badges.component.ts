import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-profile-badges',
  templateUrl: './profile-badges.component.html',
  styleUrls: ['./profile-badges.component.scss']
})
export class ProfileBadgesComponent {
  @Input({required: true}) badge: number = 1;

  A = 1
  B = 2
  C = 3
  D = 4
  E = 5
  F = 6
}
