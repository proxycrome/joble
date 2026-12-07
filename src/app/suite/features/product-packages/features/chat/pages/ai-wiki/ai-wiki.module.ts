import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { UploadMenuComponent } from './components/upload-menu/upload-menu.component';
import { DocumentUploaderComponent } from './components/document-uploader/document-uploader.component';
import { DepartmentsAccessComponent } from './components/departments-access/departments-access.component';
import { LinkUploaderComponent } from './components/link-uploader/link-uploader.component';
import { FileUploaderComponent } from './components/file-uploader/file-uploader.component';
import { DocumentCardComponent } from './components/document-card/document-card.component';
import { ChatDocumentMessageComponent } from './components/chat-document-message/chat-document-message.component';
import { ChatDocumentCardComponent } from './components/chat-document-card/chat-document-card.component';
import { DocumentTypeMenuComponent } from './components/documentype-menu/document-type-menu.component';
import { AccessMenuComponent } from './components/access-menu/access-menu.component';
import { RolesAccessComponent } from './components/roles-access/roles-access.component';
import { FileModule } from 'src/app/suite/features/shared/components/file/file.module';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule } from '@angular/material/dialog';
import { SharedDirectiveModule } from 'src/app/suite/features/shared/directives/shared-directive.module';
import { MatMenuModule } from '@angular/material/menu';
import { DepartmentAccessMenuComponent } from './components/department-access-menu/department-access-menu.component';
import { LogMessageComponent } from './components/log-message/log-message.component';

const components = [
  UploadMenuComponent,
  DocumentUploaderComponent,
  DepartmentsAccessComponent,
  LinkUploaderComponent,
  FileUploaderComponent,
  DocumentCardComponent,
  ChatDocumentMessageComponent,
  ChatDocumentCardComponent,
  DepartmentAccessMenuComponent,
  LogMessageComponent,
];

@NgModule({
  declarations: components,
  exports: components,
  imports: [
    CommonModule,
    AvatarModule,
    DocumentTypeMenuComponent,
    AccessMenuComponent,
    RolesAccessComponent,
    FileModule,
    FormElementsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    SharedDirectiveModule,
    MatMenuModule,
  ],
})
export class AiWikiModule {}
