import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'table-size',
  templateUrl: './table-size.component.html',
  styleUrls: ['./table-size.component.scss']
})
export class TableSizeComponent {
  tableSizes = [5, 10, 15, 20, 25];
  @Input() currentSize: number = 5;

  @Output() exportSize = new EventEmitter()

  setSize(size: number) {
    this.currentSize = size;
    this.exportSize.emit(size)
  }
}
