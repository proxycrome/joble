import {
  ComponentRef,
  Directive,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { SlideComponent } from '../components/slide/slide.component';

@Directive({
  selector: '[appSlide]',
})
export class SlideDirective {
  private wrapperContainer!: ComponentRef<SlideComponent>;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainerRef: ViewContainerRef
  ) {}

  ngOnInit() {
    this.wrapperContainer =
      this.viewContainerRef.createComponent(SlideComponent);
    this.wrapperContainer.instance.template = this.templateRef;
  }
}
