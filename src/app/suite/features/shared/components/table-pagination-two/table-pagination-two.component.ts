import { AfterContentInit, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'table-pagination-two',
  templateUrl: './table-pagination-two.component.html',
  styleUrls: ['./table-pagination-two.component.scss']
})
export class TablePaginationTwoComponent implements OnChanges, AfterContentInit { 
  @Input() totalResults = 0;
  @Input() pageNumber = 1;
  @Input() pageSize = 10;
  
  @Output() exportPageNumber = new EventEmitter();
  
  totalArr: number[] = [];
  selectControl: FormControl = new FormControl(this.pageNumber);
  
  ngOnChanges(changes: SimpleChanges) {
     console.log('hey', changes)
    this.items();
  }
  
  ngAfterContentInit() {
    this.items();
  }
  
  items() {
      let newArr = Array(Math.ceil(this.totalResults/this.pageSize)).fill(1);
      if (newArr.length)
         this.totalArr = newArr;
  }
  
  updateTable(key: string) {
    if (key === 'next') this.onNext()
    else if (key === 'prev') this.onPrev()
    else if (key === 'select') this.changePageNumber(1)
  }
  
  onNext() {
    if (this.pageNumber < this.totalArr.length) {
      this.pageNumber = this.pageNumber + 1;
      this.selectControl.patchValue(this.pageNumber);
  
      this.exportPageNumber.emit(this.pageNumber);
    }
  }
  
  onPrev() {
    if (this.pageNumber > 1) {
      this.pageNumber = this.pageNumber - 1
      this.selectControl.patchValue(this.pageNumber);
  
      this.exportPageNumber.emit(this.pageNumber);
    }
    
  }
  
  changePageNumber(val: number) {
    this.pageNumber = val;
    this.exportPageNumber.emit(val);
  }
  
  }
  