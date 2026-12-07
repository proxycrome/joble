import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ContactManagerComponent } from './contact-manager.component';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { ImportContactsComponent } from './components/import-contacts/import-contacts.component';
import { CreateContactComponent } from './components/create-contact/create-contact.component';
import { CampaignsComponent } from './components/campaigns/campaigns.component';
import { CreateContactMenuComponent } from './components/create-contact-menu/create-contact-menu.component';
import { SearchMenuComponent } from './components/search-menu/search-menu.component';
import { MatDialogModule } from '@angular/material/dialog';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { ContactSelectionComponent } from './components/contact-selection/contact-selection.component';
import { ContactDetailsComponent } from './components/contact-details/contact-details.component';
import { ImportContactsErrorComponent } from './modals/import-contacts-error/import-contacts-error.component';
import { CampaignFormComponent } from './modals/campaign-form/campaign-form.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ReactiveFormsModule } from '@angular/forms';
import { CollapseComponent } from '../../../../../../collapse/collapse.component';
import { FileModule } from 'src/app/suite/features/shared/components/file/file.module';
import { ContactGroupComponent } from './components/contact-group/contact-group.component';
import { FormTelInputComponent } from 'src/app/suite/features/shared/components/form-elements/form-tel-input/form-tel-input.component';
import { MatMenuModule } from '@angular/material/menu';
import { FilterContactMenuComponent } from './components/filter-contact-menu/filter-contact-menu.component';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { ScrollSpyDirective } from 'src/app/suite/features/shared/directives/scroll-spy.directive';
import { ContactHistoryModule } from './components/contact-history/contact-history.module';
import { ContactSmsModule } from './components/contact-sms/contact-sms.module';
import { AiPhoneModule } from '../../../ai-phone/ai-phone.module';
import { TestIdDirective } from 'src/app/suite/features/shared/directives/test-id.directive';
@NgModule({
  declarations: [
    ContactManagerComponent,
    ImportContactsComponent,
    CreateContactComponent,
    CampaignsComponent,
    CreateContactMenuComponent,
    SearchMenuComponent,
    ContactSelectionComponent,
    ContactDetailsComponent,
    ImportContactsErrorComponent,
    CampaignFormComponent,
    ContactGroupComponent,
    FilterContactMenuComponent,
  ],
  imports: [
    CommonModule,
    SvgIconComponent,
    MatDialogModule,
    FormElementsModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    CollapseComponent,
    FileModule,
    FormTelInputComponent,
    MatMenuModule,
    AvatarModule,
    ScrollSpyDirective,
    ContactHistoryModule,
    ContactSmsModule,
    AiPhoneModule,
    TestIdDirective,
  ],
  exports: [ContactManagerComponent],
})
export class ContactManagerModule {}
