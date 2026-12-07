import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { AvatarModule } from '../avatar.module';

@Component({
  selector: 'app-ai-sophia-avatar',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './ai-sophia-avatar.component.html',
  styleUrls: ['./ai-sophia-avatar.component.scss'],
})
export class AiSophiaAvatarComponent implements OnInit {
  @Input() size = 30;
  @Input() backgroundColor = '#07C0EA';
  @Input() innerBackgroundColor = '#F4C790';
  @Input() src!: string;

  public profile?: { username: string; profilePictureUrl: string };

  ngOnInit(): void {
    this.profile = {
      username: 'Sophia',
      profilePictureUrl:
        this.src || `${environment.assetsImagesBaseUrl}ai-sophia.png`,
    };
  }
}
