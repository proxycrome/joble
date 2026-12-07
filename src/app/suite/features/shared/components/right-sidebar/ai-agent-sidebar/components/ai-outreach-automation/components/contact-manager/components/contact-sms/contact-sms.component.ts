import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-contact-sms',
  templateUrl: './contact-sms.component.html',
  styleUrls: ['./contact-sms.component.scss'],
})
export class ContactSmsComponent {
  @Input() contact: any;
  @Output() goBack = new EventEmitter<void>();

  onGoBack() {
    this.goBack.emit();
  }
}
