import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { environment } from 'src/environments/environments';
@Component({
  selector: 'form-checkbox',
  templateUrl: './form-checkbox.component.html',
  styleUrls: ['./form-checkbox.component.scss'],
})
export class FormCheckboxComponent implements OnInit {
  @Input() checked = false;
  @Output() changed = new EventEmitter<boolean>();
  iconAssets = environment.assetsIconsBaseUrl;

  ngOnInit(): void {}

  onClick() {
    this.checked = !this.checked;
    this.changed.emit(this.checked);
  }
}
