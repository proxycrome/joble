import {
  NO_ERRORS_SCHEMA,
  NgModule,
  isDevMode,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { BrowserModule, Title } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { ToastrModule } from 'ngx-toastr';
import { environment } from 'src/environments/environments';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { StoreCoreModule } from './store-core/store-core.module';

import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthInterceptor } from './suite/features/shared/interceptors/auth.interceptor';
import { BaseUrlService } from './suite/features/shared/services/base-url.service';
import { HttpUtilService } from './suite/features/shared/services/http-util.service';
import { map } from 'rxjs';
import {
  JOBPRO_MEETING_BASE_URL_TOKEN,
  JOBPRO_MEETING_BASE_URL_VALUE,
  JOBPRO_MEETING_ID$,
} from './suite/features/shared/constants/meeting-link';
import { TourMatMenuModule } from 'ngx-ui-tour-md-menu';
import { SocketIoModule } from 'ngx-socket-io';
import { AppService } from './app.service';
import { ChatSocket } from './suite/features/shared/sockets/chat.socket';
import { ChatBotSocket } from './suite/features/shared/sockets/chat-bot.socket';
import { CallDialogComponent } from './suite/features/shared/components/call/call-dialog/call-dialog.component';
import { ServiceWorkerModule } from '@angular/service-worker';
import { DBConfig, NgxIndexedDBModule } from 'ngx-indexed-db';
import { OngoingCallDialogComponent } from './suite/features/shared/components/call/outgoing/ongoing-call-dialog/ongoing-call-dialog.component';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { EffectsModule } from '@ngrx/effects';
import { AuthEffects } from '@effects/auth.effects';
import { JobIdEffects } from '@effects/jobid.effects';
import { TeamMemberEffects } from '@effects/team-member.effects';
import { UserEffects } from '@effects/user.effects';
import { TeamMembersWithSkillsEffects } from '@effects/team-member-with-skills.effects';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { NgMaterialModule } from './ng-material/ng-material.module';
import { SvgIconModule } from './suite/features/shared/components/svg-icon/svg-icon.module';
import { ContactEffects } from '@effects/contact.effects';
import { CampaignEffects } from '@effects/campaign.effects';
import { AiOnboardingService } from './suite/features/shared/services/ai-onboarding.service';
import { UserContactEffects } from '@effects/user-contact.effect';
import { ContactGroupEffects } from '@effects/contact-group.effects';
import { PhoneHubService } from './suite/features/shared/services/phone-hub.service';
import { TwilioService } from './suite/features/shared/services/twilio.service';
import { AiChatagentConversationEffects } from '@effects/ai-chat-agent-conversation.effects';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { getMessaging, provideMessaging } from '@angular/fire/messaging';
import { CallEffects } from '@effects/call.effect';
import { AiPhoneActivityEffects } from '@effects/ai-phone-activity.effects';

const dbConfig: DBConfig = {
  name: 'DasboardDB',
  version: 1,
  objectStoresMeta: [
    {
      store: 'dashboard',
      storeConfig: { keyPath: 'id', autoIncrement: true },
      storeSchema: [
        { name: 'key', keypath: 'key', options: { unique: true } },
        { name: 'value', keypath: 'value', options: { unique: true } },
      ],
    },
  ],
};

@NgModule({
  declarations: [AppComponent],
  imports: [
    DragDropModule,
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    SocketIoModule,
    MatDialogModule,
    NgMaterialModule,
    HttpClientModule,
    RouterModule,
    StoreCoreModule,
    CommonModule,
    NgxIndexedDBModule.forRoot(dbConfig),
    EffectsModule.forFeature([
      UserEffects,
      TeamMemberEffects,
      JobIdEffects,
      AuthEffects,
      TeamMembersWithSkillsEffects,
      ContactEffects,
      CampaignEffects,
      UserContactEffects,
      ContactGroupEffects,
      AiChatagentConversationEffects,
      CallEffects,
      AiPhoneActivityEffects,
    ]),

    StoreDevtoolsModule.instrument({
      maxAge: 100, // Retains last 25 states
      logOnly: environment.production, // Restrict extension to log-only mode
    }),
    ToastrModule.forRoot({
      timeOut: 5000, // 15 seconds
      closeButton: true,
      progressBar: false,
      enableHtml: true,
      preventDuplicates: true,
    }),
    StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: !isDevMode() }),
    TourMatMenuModule,
    CallDialogComponent,
    OngoingCallDialogComponent,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: !isDevMode(),
      // Register the ServiceWorker as soon as the application is stable
      // or after 30 seconds (whichever comes first).
      registrationStrategy: 'registerWhenStable:30000',
    }),
    NgxDaterangepickerMd.forRoot(),
    SvgIconModule,
    provideMessaging(() => getMessaging()),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
  ],
  providers: [
    {
      provide: JOBPRO_MEETING_BASE_URL_TOKEN,
      useFactory: () => {
        if (window) {
          return `${window.location.origin}/suite/pkg/join-meeting`;
        }
        return JOBPRO_MEETING_BASE_URL_VALUE;
      },
    },
    {
      provide: JOBPRO_MEETING_ID$,
      useFactory: (route: ActivatedRoute) =>
        route.params.pipe(map((param) => param['meetingId'] || null)),
      deps: [ActivatedRoute],
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    BaseUrlService,
    AppService,
    HttpUtilService,
    Title,
    ChatSocket,
    ChatBotSocket,
    AiOnboardingService,
    PhoneHubService,
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class AppModule {
  constructor(
    private readonly phoneHubService: PhoneHubService,
    private readonly twilioService: TwilioService
  ) {}
}
