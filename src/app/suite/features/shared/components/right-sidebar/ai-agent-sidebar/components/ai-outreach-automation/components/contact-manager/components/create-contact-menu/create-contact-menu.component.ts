import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-create-contact-menu',
  templateUrl: './create-contact-menu.component.html',
  styleUrls: ['./create-contact-menu.component.scss'],
})
export class CreateContactMenuComponent implements OnInit, OnDestroy {
  @Output() select = new EventEmitter<'add' | 'import'>();

  ngOnInit(): void {}

  ngOnDestroy(): void {}
}
