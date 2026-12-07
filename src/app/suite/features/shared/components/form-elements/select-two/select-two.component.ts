import { Router } from '@angular/router';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'select-two',
  templateUrl: './select-two.component.html',
  styleUrls: ['./select-two.component.scss']
})
export class SelectTwoComponent {
  openStatusList = false;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Input() addNew: string = '';
  @Input() viewAll: string = '';
  @Input() title: string = '';

  @Input() options: any = [];
  @Input() optionKey: string = '';

  @Output() requestAdd = new EventEmitter();
  @Output() requestInvitation = new EventEmitter();
  @Output() requestViewAll = new EventEmitter();
  @Output() requestDetails = new EventEmitter();

  constructor(private router: Router) { }

  closeStatusMenu() { this.openStatusList = false }
  openStatusMenu() { this.openStatusList = true }

  goToAdd() {
    if (this.title) {
      if (this.title == 'My Team')
        this.requestInvitation.emit({ from: this.title });
      else
        this.requestAdd.emit({ from: this.title })
    }
  }

  goToViewAll() {
    if (this.title) { }
    this.requestViewAll.emit({ from: this.title })
    this.closeStatusMenu()
  }

  goToDetails(option: any) {
    this.requestDetails.emit({ from: this.title, data: option });
    this.closeStatusMenu()
  }
}
