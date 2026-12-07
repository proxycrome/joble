import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-url',
  templateUrl: './url.component.html',
  styleUrls: ['./url.component.scss'],
})
export class UrlComponent {
  @Input() title = '';
  @Input() link = '';

  get meta() {
    const data = {
      type: 'url',
      title: this.title,
      link: this.link,
    };
    return JSON.stringify(data, null, 0);
  }
}
