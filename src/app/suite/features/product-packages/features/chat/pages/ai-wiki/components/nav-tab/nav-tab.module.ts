import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavTabItemComponent } from './nav-tab-item/nav-tab-item.component';
import { NavTabComponent } from './nav-tab.component';

const components = [NavTabItemComponent, NavTabComponent];
@NgModule({
  declarations: components,
  exports: components,
  imports: [CommonModule],
})
export class NavTabModule {}
