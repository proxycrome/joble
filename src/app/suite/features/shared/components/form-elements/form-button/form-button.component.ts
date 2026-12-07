import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'form-button',
  templateUrl: './form-button.component.html',
  styleUrls: ['./form-button.component.scss']
})
export class FormButtonComponent {
  @Input() solidBlue = false;
  @Input() btnText = 'Submit';

  @Output() submit = new EventEmitter()

  onSubmit() {
    this.submit.emit();
  }

}
