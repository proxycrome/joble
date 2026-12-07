import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mat-outline-form',
  templateUrl: './mat-ouline-form.component.html',
  styleUrls: ['./mat-ouline-form.component.scss']
})
export class MatOulineFormComponent {
  @Input() type: string = 'text'
  @Input() options: any = {type: '',  display: '', value: '', options: [] }
  @Input() label: string = ''
  @Input() placeholder: string = ''
  @Input() formcontrol: string = ''

  @Output() value: EventEmitter<any> = new EventEmitter<any>()

}
