import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-no-phone-number',
  templateUrl: './no-phone-number.component.html',
  styleUrls: ['./no-phone-number.component.scss'],
})
export class NoPhoneNumberComponent {
  @Output() cancel = new EventEmitter<void>();

  public isAdmin = false;

  constructor(private readonly router: Router, private readonly store: Store) {
    this.store.select(selectCurrentUser).subscribe((user) => {
      this.isAdmin = (user?.Role ?? '').toLowerCase().includes('admin');
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  buyPhonenumber() {
    window.open(`${environment.ADMIN_BASE_URL}/dashboard`, '_black');
  }
}
