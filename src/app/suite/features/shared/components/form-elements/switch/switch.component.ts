import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'app-switch',
  templateUrl: './switch.component.html',
  styleUrls: ['./switch.component.scss'],
})
export class SwitchComponent implements OnInit, OnChanges {
  @Output() switchStateEmitter = new EventEmitter<boolean>();
  @Input() switchState = false;
  @Input() color: string = '';
  @Input() tooltip: string = '';

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    this.switchState = changes['switchState'].currentValue;
  }

  ngOnInit(): void {
    if (this.color) {
      this.changeColor();
    }
  }

  toggleSwitch() {
    this.switchState = !this.switchState;
    this.switchStateEmitter.emit(this.switchState);
  }

  changeColor() {
    document.documentElement.style.setProperty(
      `--${'switch-base-color'}`,
      this.color
    ); //suffix may be px or ''
  }
}
