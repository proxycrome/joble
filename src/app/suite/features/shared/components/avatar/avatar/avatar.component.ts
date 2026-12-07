import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { TeamMemberProfile } from '../../../models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { selectUserConnectionById } from '@store/user-connection.store';
import { Subject, takeUntil } from 'rxjs';
import {
  USER_STATUS_MAP,
  USER_STATUSES,
  UserConnectionStatus,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

const defaultBgColor = `linear-gradient(
    159.94deg,
    rgba(0, 140, 254, 0.31) 6.81%,
    rgba(188, 72, 217, 0.32) 26.12%,
    rgba(14, 141, 69, 0.45) 39.99%,
    rgba(247, 149, 33, 0.47) 65.38%,
    rgba(44, 41, 115, 0.66) 81.4%
  )`;

const defaultInnerColor = `linear-gradient(87.93deg, #e3556d 1.63%, #f4778c 98.26%)`;

@Component({
  selector: 'app-avatar',
  templateUrl: './avatar.component.html',
  styleUrls: ['./avatar.component.scss'],
})
export class AvatarComponent implements OnInit, OnDestroy, OnChanges {
  @Input() user?: TeamMemberProfile;
  @Input() backgroundColor?: string;
  @Input() centered = false;
  @Input() filled = false;
  @Input() size = 30;
  @Input() statusSize = 8;
  @Input() showStatus = true;
  @Input() showShadow = false;
  @Output() select = new EventEmitter<string | undefined>();
  USER_STATUSES = USER_STATUSES;
  BASE_PERCENT = 0.97;
  innerSize = this.size - this.BASE_PERCENT;
  @Input() innerBackground?: string;
  fontSize = 1;
  unsubscriber = new Subject<void>();
  constructor(private store: Store) {}

  ngOnInit(): void {
    this.backgroundColor = this.backgroundColor ?? defaultBgColor;
    this.innerBackground = this.innerBackground ?? defaultInnerColor;
    this.init();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const size = changes['size'];
    if (size && size.currentValue !== size.previousValue) {
      this.init();
    }
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get initial() {
    const username = this.user?.username ?? '';
    return username
      .split(' ')
      .slice(0, 2)
      .map((d) => d.at(0) ?? '')
      .join('');
  }

  get status() {
    const unknown = USER_STATUS_MAP[USER_STATUSES.UNKNOWN];
    if (!this.user || !this.user.status) return unknown;
    return USER_STATUS_MAP[this.user.status] ?? unknown;
  }

  onSelect() {
    this.select.emit(this.user?.id);
  }

  init() {
    this.innerSize = this.filled
      ? this.size
      : Math.round(this.size * this.BASE_PERCENT);
    this.innerBackground = this.filled ? '#ffffff' : this.innerBackground;
    this.fontSize = this.size * (this.filled ? 0.4 : 0.35) || 0.85;
  }
}
