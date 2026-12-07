import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'three-dots',
  templateUrl: './three-dots.component.html',
  styleUrls: ['./three-dots.component.scss']
})
export class ThreeDotsComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  @Input() height: number = 26;
  @Input() width: number = 26;
  @Input() name: string = '';
  @Input() whiteIcon: boolean = false;

  @Input() viewBtn: boolean = false;
  @Input() editBtn: boolean = true;
  @Input() deleteBtn: boolean = true;

  @Input() id: string = '';

  @Output() onDelete = new EventEmitter();
  @Output() onView = new EventEmitter();
  @Output() onEdit = new EventEmitter();

  showDropdown = false;

  deleteRequest() {
    if (this.id)
      this.onDelete.next(this.id);
  }
  viewRequest() {
    if (this.id)
      this.onView.next(this.id);
  }

  editRequest() {
    if (this.id)
      this.onEdit.next(this.id);
  }

}
