import { Injector, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { createCustomElement } from '@angular/elements';
import { UrlComponent } from './url/url.component';
import { UserTagComponent } from './user-tag/user-tag.component';
import { MatMenuModule } from '@angular/material/menu';
import { AvatarModule } from '../components/avatar/avatar.module';
import { ButtonOutlineComponent } from './button-outline/button-outline.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@NgModule({
  declarations: [UrlComponent, UserTagComponent],
  imports: [
    CommonModule,
    MatMenuModule,
    AvatarModule,
    ButtonOutlineComponent,
    MatTooltipModule,
  ],
})
export class CustomElementModule {
  elements = [
    { component: UrlComponent, tag: 'app-url' },
    { component: UserTagComponent, tag: 'app-user-tag' },
    { component: ButtonOutlineComponent, tag: 'app-button-outline' },
  ];
  constructor(injector: Injector) {
    this.elements.forEach((item) => {
      if (!customElements.get(item.tag)) {
        const element = createCustomElement<any>(item.component, { injector });
        customElements.define(item.tag, element);
      }
    });
  }
}
