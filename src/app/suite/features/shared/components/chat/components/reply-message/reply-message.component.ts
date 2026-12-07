import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { Observable, Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectTeamMemberInChat } from '@store/team-member.store';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { environment } from 'src/environments/environments';
import { SafePipe } from '../../../../pipes/safe.pipe';

@Component({
  selector: 'app-reply-message',
  standalone: true,
  imports: [CommonModule, SafePipe],
  templateUrl: './reply-message.component.html',
  styleUrls: ['./reply-message.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ReplyMessageComponent implements OnInit {
  @Input() message!: ChatMessage;
  @Output() exit = new EventEmitter<void>();
  public iconAssets = environment.assetsIconsBaseUrl;
  public sender$: Observable<TeamMemberProfile | undefined> = new Subject();
  public text = '';

  constructor(
    private readonly chatFormatService: ChatFormatService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.sender$ = this.store.select(
      selectTeamMemberInChat({
        jobProUserId: this.message.senderJobProUserId!,
        tenantId: [],
        username: '',
      })
    );

    this.text = this.chatFormatService.getMessageText(this.message);
  }

  onExit() {
    this.exit.emit();
  }
}
