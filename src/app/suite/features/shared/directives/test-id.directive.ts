import { Directive, ElementRef, Input, OnInit, Renderer2 } from '@angular/core';
import { v4 as uuid } from 'uuid';

@Directive({
  selector: '[appTestId]',
  standalone: true,
})
export class TestIdDirective implements OnInit {
  @Input('appTestId') id!: string;

  constructor(
    private readonly elementRef: ElementRef,
    private readonly renderer: Renderer2
  ) {}

  ngOnInit(): void {
    if (this.elementRef) {
      this.renderer.setAttribute(
        this.elementRef.nativeElement,
        'data-testid',
        this.id
      );
    }
  }
}
