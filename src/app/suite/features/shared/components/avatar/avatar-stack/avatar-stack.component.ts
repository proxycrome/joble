import { Component, Input, OnInit } from '@angular/core';
import { TeamMemberProfile } from '../../../models/chat/chat-team-members.model';

@Component({
  selector: 'app-avatar-stack',
  templateUrl: './avatar-stack.component.html',
  styleUrls: ['./avatar-stack.component.scss'],
})
export class AvatarStackComponent implements OnInit {
  @Input() teamMembers: TeamMemberProfile[] = [];
  @Input() size = 2;
  @Input() shapeSize = 30;
  @Input() marginLeft = 0;
  @Input() showStatus = true;
  @Input() statusSize = 8;
  @Input() midSize?: number;
  @Input() showShadow = false;
  fontSize = 1;

  ngOnInit(): void {
    this.fontSize = this.shapeSize * 0.4 || 0.85;
  }

  getInitial(username?: string) {
    username = username ?? '';
    return username.split(' ')[0].substring(0, 2).toUpperCase();
  }

  get capacity() {
    return this.teamMembers.length > this.size ? this.size - 1 : this.size;
  }

  get members() {
    return this.teamMembers.filter((d) => !!d).slice(0, this.capacity);
  }

  get remainder() {
    return this.teamMembers.length - this.size + 1;
  }

  get median() {
    const isEven = this.size % 2 === 0;
    if (isEven) return -1;
    return Math.floor(this.size / 2);
  }

  get midShapeSize() {
    return this.midSize ? this.midSize : this.shapeSize;
  }

  trackBy(index: number) {
    return index;
  }
}
