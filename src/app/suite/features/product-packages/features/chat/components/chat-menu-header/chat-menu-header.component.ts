import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';

@Component({
  standalone: true,
  imports: [CommonModule, FormElementsModule],
  selector: 'app-chat-menu-header',
  templateUrl: './chat-menu-header.component.html',
  styleUrls: ['./chat-menu-header.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ChatMenuHeaderComponent {
  @Input() title = '';
  @Output() add = new EventEmitter<void>();
  @Output() search = new EventEmitter<string>();
  showSearch = false;

  toggleSearch() {
    this.showSearch = !this.showSearch;
    if (!this.showSearch) this.search.emit('');
  }

  onSearch(term: string) {
    this.search.emit(term);
  }

  onAdd() {
    this.add.emit();
  }
}
