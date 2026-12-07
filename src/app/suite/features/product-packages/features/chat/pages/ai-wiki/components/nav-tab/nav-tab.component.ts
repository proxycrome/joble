import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-nav-tab',
  templateUrl: './nav-tab.component.html',
  styleUrls: ['./nav-tab.component.scss'],
})
export class NavTabComponent {
  @Input() tabClass = '';
  @Input() bgColor = '#f7f7f8';
}
