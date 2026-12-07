import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent } from './avatar/avatar.component';
import { AvatarStackComponent } from './avatar-stack/avatar-stack.component';
import { AiAvatarComponent } from './ai-avatar/ai-avatar.component';
import { AiWikiAvatarComponent } from './ai-wiki-avatar/ai-wiki-avatar.component';

const components = [
  AvatarComponent,
  AvatarStackComponent,
  AiAvatarComponent,
  AiWikiAvatarComponent,
];
@NgModule({
  declarations: components,
  imports: [CommonModule],
  exports: components,
})
export class AvatarModule {}
