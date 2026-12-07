import {
  Component,
  EventEmitter,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { NgFor, TitleCasePipe } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { WikiFileType } from 'src/app/suite/features/shared/models/wiki';

@Component({
  selector: 'app-document-type-menu',
  standalone: true,
  imports: [MatMenuModule, NgFor, TitleCasePipe],
  templateUrl: './document-type-menu.component.html',
  styleUrls: ['./document-type-menu.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class DocumentTypeMenuComponent {
  @Output() select = new EventEmitter<WikiFileType>();
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  options = [
    { key: 'Training Material', value: WikiFileType.TrainingMaterial },
    { key: 'Attachment', value: WikiFileType.Attachment },
  ];

  onSelect(value: WikiFileType) {
    this.select.emit(value);
  }
}
