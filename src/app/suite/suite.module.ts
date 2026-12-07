import {
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  NgModule,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { SuiteRoutingModule } from './suite-routing.module';
import { SuiteComponent } from './suite.component';
import { SharedModule } from './features/shared/shared.module';
import { NotFoundPageComponent } from './features/not-found-page/not-found-page.component';
import { SocketIoConfig, SocketIoModule } from 'ngx-socket-io';
import { environment } from 'src/environments/environments';
import { EffectsModule } from '@ngrx/effects';
import { UserEffects } from '@effects/user.effects';
import { TeamMemberEffects } from '@effects/team-member.effects';
import { JobIdEffects } from '@effects/jobid.effects';
import { AuthEffects } from '@effects/auth.effects';
import { TeamMembersWithSkillsEffects } from '@effects/team-member-with-skills.effects';
import { TwoFaComponent } from './features/auth/two-fa/two-fa.component';
import { FormsModule } from '@angular/forms';
import { NgMaterialModule } from '../ng-material/ng-material.module';


@NgModule({
  declarations: [SuiteComponent, NotFoundPageComponent, TwoFaComponent],
  imports: [
    CommonModule,
    SuiteRoutingModule,
    SharedModule,
    FormsModule,
    NgMaterialModule,
    EffectsModule.forFeature([UserEffects, TeamMemberEffects, JobIdEffects, AuthEffects, TeamMembersWithSkillsEffects]),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SuiteModule {}
