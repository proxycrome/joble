import { NgModule } from "@angular/core";
import { MeetingTeamMemberAvatarComponent } from "./components/meeting-team-member-avatar/meeting-team-member-avatar.component";
import { CommonModule } from "@angular/common";
import { NgMaterialModule } from "src/app/ng-material/ng-material.module";
import { MatTooltipModule } from "@angular/material/tooltip";

@NgModule({
  declarations: [MeetingTeamMemberAvatarComponent],
  imports: [CommonModule, MatTooltipModule],
  exports: [MeetingTeamMemberAvatarComponent],
  providers: []
})

export class SharedAvatarModule {}