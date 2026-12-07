import { Component, ElementRef, EventEmitter, HostListener, OnDestroy, OnInit, Output, Renderer2 } from '@angular/core';

@Component({
  selector: 'app-priority-list',
  templateUrl: './priority-list.component.html',
  styleUrls: ['./priority-list.component.scss']
})

export class PriorityListComponent implements OnInit, OnDestroy {
  priorityList = [
    {
      name: 'Low',
      value: 0
    },
    {
      name: 'Medium',
      value: 1
    },
    {
      name: 'High',
      value: 2
    }
  ]
  @Output() selectedPriority = new EventEmitter<any>();
  @Output() closePriorityComponent = new EventEmitter<void>();
  private clickListener: (() => void) | null = null;

  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) { }

  ngOnInit() {
    setTimeout(() => { // Ensures the component is fully rendered before listening
      this.clickListener = this.renderer.listen('document', 'mousedown', (event: Event) => {
        if (!this.elementRef.nativeElement.contains(event.target)) {
          console.log('Clicked outside app-assignee, closing it');
          this.closePriorityComponent.emit();
        }
      });
    });
  }

  ngOnDestroy() {
    if (this.clickListener) {
      this.clickListener();
    }
  }

  selectPriority(priority: any) {
    this.selectedPriority.emit(priority);
  }

  @HostListener('document:click', ['$event.target'])
    onClickOutside(target: HTMLElement) {
      if (!this.elementRef.nativeElement.contains(target)) {
        this.closePriorityComponent.emit();
      }
  }

}
