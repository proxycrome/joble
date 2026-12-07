import { NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-member-chip',
  standalone: true,
  imports: [SharedAvatarModule, NgIf],
  templateUrl: './member-chip.component.html',
  styleUrls: ['./member-chip.component.scss'],
})
export class MemberChipComponent {
  @Input() picture?: string;
  @Input() name?: string;
  @Input() score?: number;
  @Input() showRemove = true;
  @Input() isExternal?: boolean;
  @Output() remove = new EventEmitter<void>();

  public iconBaseUrl = environment.assetsIconsBaseUrl;

  constructor() {}

  onRemove() {
    this.remove.emit();
  }
}
