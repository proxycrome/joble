import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-custom-paginator',
  templateUrl: './custom-paginator.component.html',
  styleUrls: ['./custom-paginator.component.scss']
})
export class CustomPaginatorComponent {
  constructor() { }

  @Input() length: number = 1;
  @Input() currPage: number = 1;
  @Input() size: number = 10;

  @Output() page = new EventEmitter<any>();

  startNumber: number = 0;
  endNumber: number = 10;
  totalLength: number = 100;
  selected: number = 1;
  numberCards: number[] = [1]

  start: number = 0;
  end: number = 3;

  ngOnChanges(SimpleChanges: SimpleChanges): void {    
    if(SimpleChanges['currPage']?.currentValue) this.currPage = SimpleChanges['currPage'].currentValue - 1
    if(SimpleChanges['length']?.currentValue) this.length = SimpleChanges['length'].currentValue
    if(SimpleChanges['size']?.currentValue) this.size = SimpleChanges['size'].currentValue

    console.log(this.size, this.currPage, this.length);

    this.calcPaginator()
    // console.log(this.currPage, SimpleChanges['currPage'].currentValue);

  }

  calcPaginator() {
    if (this.length > this.size) {
      this.startNumber = (this.currPage * this.size) + 1
      if (this.startNumber + (this.size - 1) > this.length) this.endNumber = this.length
      else this.endNumber = this.startNumber + (this.size - 1)
      this.selected = this.currPage + 1

      this.numberCards = []
      let i = 0
      while (i * this.size < this.length) {
        this.numberCards.push(i + 1)
        i++
      }      
    } else {
      this.startNumber = 1
      this.endNumber = this.length
      this.selected = 1
      this.numberCards = [1]
    }
    this.totalLength = this.length
  }

  gotoPage(num: number) {
    if (num == this.selected) return
    let p = {
      pageIndex: num,
      pageSize: 10
    }
    this.selected = num - 1
    this.page.emit(num)
  }

  ngOnInit(): void {
    this.calcPaginator()
  }

  prev() {
    this.end = this.end - 1
    this.start = this.start - 1
    console.log(this.numberCards, this.start, this.end);

  }

  next() {
    this.end = this.end + 1
    this.start = this.start + 1
    console.log(this.numberCards, this.start, this.end);
  }
}
