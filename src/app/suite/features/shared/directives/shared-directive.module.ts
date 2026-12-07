import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClickOutsideDirective } from './click-outside.directive';
import { DragDropDirective } from './drag-drop.directive';

const components = [ DragDropDirective];

@NgModule({
  declarations: components,
  exports: [...components, ClickOutsideDirective],
  imports: [CommonModule, ClickOutsideDirective],
})
export class SharedDirectiveModule {}
