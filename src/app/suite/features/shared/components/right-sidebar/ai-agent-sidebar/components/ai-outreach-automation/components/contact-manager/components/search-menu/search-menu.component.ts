import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { ContactKeys } from 'src/app/suite/features/shared/models/contact';

@Component({
  selector: 'app-search-menu',
  templateUrl: './search-menu.component.html',
  styleUrls: ['./search-menu.component.scss'],
})
export class SearchMenuComponent implements OnInit, OnDestroy {
  @Output() filter = new EventEmitter<ContactKeys[]>();
  @Output() search = new EventEmitter<string>();
  @Input() showFilter = true;

  public filters: { name: string; value: ContactKeys; selected: boolean }[] = [
    { name: 'Name', value: 'Name', selected: true },
    { name: 'Industry', value: 'Industry', selected: false },
    { name: 'Country code', value: 'PhoneNumber', selected: false },
    { name: 'Date created', value: 'CreatedAt', selected: false },
  ];

  ngOnInit(): void {
    this.filter.emit(
      this.filters.filter((d) => d.selected).map((d) => d.value)
    );
  }

  ngOnDestroy(): void {}

  toggleFilter(item: { name: string; selected: boolean }) {
    item.selected = !item.selected;
    this.filter.emit(
      this.filters.filter((d) => d.selected).map((d) => d.value)
    );
  }

  onSearch(term: string) {
    this.search.emit(term);
  }
}
