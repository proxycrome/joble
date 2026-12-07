import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Subject, Observable, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-searchbox',
  templateUrl: './searchbox.component.html',
  styleUrls: ['./searchbox.component.scss'],
})
export class SearchboxComponent implements OnInit, AfterViewInit {
  @ViewChild('searchbox', { static: false }) input: any;
  searchTerm$ = new Subject<string>();

  @Input() placeHolder = 'Search...';
  @Input() hasBorder = true;
  @Input() curvedBorder = false;
  @Input() borderRadius = '50px';
  @Input() borderColor = '#BDD4F1';
  @Input() searchValue = '';
  @Input() height = '2rem';
  @Input() imgHeight = '16px';
  @Input() imgWidth = '16px'

  @Output() exportSearchTerm = new EventEmitter();
  @Output() closeSearch = new EventEmitter();

  @Input() showClearBtn = false;
  @Input() showSearchIcon = true;

  constructor() {
    this.search(this.searchTerm$);
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.input) this.input.nativeElement.focus();
    }, 1000);
  }

  ngOnInit(): void {}

  // Updating Search Parameter
  search(terms: Observable<string>) {
    terms.pipe(debounceTime(400), distinctUntilChanged()).subscribe((term) => {
      if (term) this.showClearBtn = true;
      else this.showClearBtn = false;

      this.exportSearchTerm.next(term);
    });
  }

  ngOnChange(simplechanges: SimpleChanges): void {
    if (simplechanges['searchValue'].currentValue) {
      this.search(simplechanges['searchValue'].currentValue);
    }
  }

  clearSearchBox() {
    this.input.nativeElement.value = '';
    this.showClearBtn = false;

    this.exportSearchTerm.next('');
    this.closeSearch.next(false);
  }
}
