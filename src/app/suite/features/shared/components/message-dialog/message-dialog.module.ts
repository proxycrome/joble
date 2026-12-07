import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageDialogComponent } from './components/message-dialog.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { SafePipe } from '../../pipes/safe.pipe';

@NgModule({
  declarations: [MessageDialogComponent],
  imports: [CommonModule, NgMaterialModule, SafePipe],
})
export class MessageDialogModule {}
