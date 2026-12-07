import { Component, EventEmitter,
  Input, Output, OnInit, AfterContentChecked} from '@angular/core';

@Component({
  selector: 'app-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.scss']
})
export class DropdownComponent implements OnInit, AfterContentChecked {

  open = false
  selectedItem: any

  @Input()
  title: any = 'Select Item';

  @Input()
  fields: any[] = []

  @Output()
  onSelect = new EventEmitter<any>();

  @Input()
  selectedIndex: any = null;

  ngOnInit(): void {
    this.initSelected()
  }

  ngAfterContentChecked(): void {
    this.initSelected()
  }

  initSelected() {
    if(this.selectedIndex != null) {
      this.selectedItem =
        this.fields[this.selectedIndex]
    }
  }

  toggleDrop() {
    this.open = !this.open
  }

  itemSelected(item: any) {
    this.open = !this.open
    this.onSelect.emit(item)
    this.selectedItem = item
  }
}
