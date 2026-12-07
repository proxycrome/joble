import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'form-stepper-button',
  templateUrl: './form-stepper-button.component.html',
  styleUrls: ['./form-stepper-button.component.scss']
})
export class FormStepperButtonComponent {
  @Input() solidBlue = false;
  @Input() bgColor = '#EBEEFE';
  @Input() txtColor = '#2907B0';
  @Input() btnText = 'Submit';
  @Input() btnNext = false;
  @Input() showIcon = true;

  @Output() submit = new EventEmitter()

  onSubmit() {
    this.submit.emit();
  }

}