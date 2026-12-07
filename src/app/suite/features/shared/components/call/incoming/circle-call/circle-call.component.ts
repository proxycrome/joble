import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatCall } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-circle-call',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './circle-call.component.html',
  styleUrls: ['./circle-call.component.scss'],
})
export class CircleCallComponent {
  @Input() callData!: ChatCall;
  @Output() accept = new EventEmitter<void>();
  @Output() reject = new EventEmitter<void>();
  iconAssets = environment.assetsIconsBaseUrl;

  onAccept() {
    this.accept.next();
  }

  onReject() {
    this.reject.next();
  }
}
