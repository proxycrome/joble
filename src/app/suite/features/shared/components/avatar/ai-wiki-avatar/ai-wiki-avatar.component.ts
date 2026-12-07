import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ai-wiki-avatar',
  templateUrl: './ai-wiki-avatar.component.html',
  styleUrls: ['./ai-wiki-avatar.component.scss'],
})
export class AiWikiAvatarComponent {
  @Input() size = 30;
  profile = {
    username: 'Luna',
    profilePictureUrl: 'assets/images/ai-luna.png',
  };
}
