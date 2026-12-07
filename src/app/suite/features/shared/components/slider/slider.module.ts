import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SlideDirective } from './directives/slide.directive';
import { SlideComponent } from './components/slide/slide.component';
import { SliderComponent } from './slider.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

const items = [SliderComponent, SlideDirective, SlideComponent];
@NgModule({
  declarations: items,
  exports: items,
  imports: [CommonModule, MatProgressSpinnerModule],
})
export class SliderModule {}
