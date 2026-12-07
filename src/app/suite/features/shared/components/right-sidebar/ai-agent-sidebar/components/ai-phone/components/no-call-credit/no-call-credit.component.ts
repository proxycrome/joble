import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-no-call-credit',
  templateUrl: './no-call-credit.component.html',
  styleUrls: ['./no-call-credit.component.scss'],
})
export class NoCallCreditComponent {
  @Output() cancel = new EventEmitter<void>();

  onCancel(): void {
    this.cancel.emit();
  }
}
