import { Component, Input, ViewContainerRef } from '@angular/core';

@Component({
  selector: 'app-meeting-team-member-avatar',
  templateUrl: './meeting-team-member-avatar.component.html',
  styleUrls: ['./meeting-team-member-avatar.component.scss'],
})
export class MeetingTeamMemberAvatarComponent {
  @Input() dimension = 36;
  @Input() fontSize = 1.5;
  @Input() teamMemberName: string = '';
  @Input() teamMemberImg: string = '';
  @Input() teamMemberAvatarText: string = '';
  @Input() showTip = true;
  /**
   * @param tooltipShowDelay: Tooltip Show Delay time milliseconds defaulted to 200
   */
  @Input() tooltipShowDelay = 100;

  constructor(private readonly viewContainer: ViewContainerRef) {}

  ngOnInit(): void {
    this.fontSize = this.dimension * 0.45;
    const container: HTMLElement = this.viewContainer.element.nativeElement;
    const size = this.dimension; //+ this.dimension * 0.25;
    container.style.width = `${size}px`;
    container.style.height = `${size}px`;
    container.style.display = 'inline-table';
    // container.style.flexDirection = 'column';
    // container.style.justifyContent = 'center';
    // container.style.alignContent = 'center';

    this.teamMemberAvatarText =
      this.teamMemberAvatarText ||
      (this.teamMemberName ?? '')
        .split(' ')
        .slice(0, 2)
        .map((d) => d[0])
        .join('');
  }
}
