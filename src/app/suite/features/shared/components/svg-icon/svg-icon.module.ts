import { inject, NgModule } from '@angular/core';
import { SvgIconRegistryService } from './services/svg-icon-registry.service';
import { SvgIconComponent } from './svg-icon.component';
import { APP_ICONS } from './data';
import { DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environments';

const baseUrl = `${environment.assetsIconsBaseUrl}svg`;

@NgModule({
  declarations: [],
  imports: [SvgIconComponent],
  exports: [SvgIconComponent],
})
export class SvgIconModule {
  constructor() {
    const iconRegistry = inject(SvgIconRegistryService);
    const sanitizer = inject(DomSanitizer);
    const icons = APP_ICONS.map((icon) => ({
      iconName: icon,
      url: sanitizer.bypassSecurityTrustResourceUrl(`${baseUrl}/${icon}.svg`),
    }));

    iconRegistry.addIcons(icons);
  }
}
