import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'app-nav-tab-item',
  templateUrl: './nav-tab-item.component.html',
  styleUrls: ['./nav-tab-item.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class NavTabItemComponent implements OnInit {
  @Input() active = false;
  @Input() tabItemClass = '';
  @Input() color = '#7e858b';
  @Input() borderColor = 'transparent';
  @Input() activeColor = '#7e858b';
  @Input() activeBorderColor = '#7e858b';
  @Output() click = new EventEmitter<void>();
  @ViewChild('tabItem', { static: true }) tabItem!: TemplateRef<any>;

  constructor(private viewContainerRef: ViewContainerRef) {}

  ngOnInit(): void {
    this.viewContainerRef.createEmbeddedView(this.tabItem);
    this.viewContainerRef.element.nativeElement.remove();
  }

  onClick() {
    this.click.emit();
  }
}
