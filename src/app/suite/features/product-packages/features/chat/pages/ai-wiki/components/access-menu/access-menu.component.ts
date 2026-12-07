import { NgFor, TitleCasePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { WikiMemberAccessStatus } from 'src/app/suite/features/shared/models/wiki';

@Component({
  selector: 'app-access-menu',
  templateUrl: './access-menu.component.html',
  styleUrls: ['./access-menu.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [MatMenuModule, NgFor, TitleCasePipe],
})
export class AccessMenuComponent {
  @Output() select = new EventEmitter<WikiMemberAccessStatus>();
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  options = [
    { key: 'accesss', value: WikiMemberAccessStatus.Access },
    { key: 'no accesss', value: WikiMemberAccessStatus.NoAccess },
  ];

  onSelect(option: WikiMemberAccessStatus) {
    this.select.emit(option);
  }
}
