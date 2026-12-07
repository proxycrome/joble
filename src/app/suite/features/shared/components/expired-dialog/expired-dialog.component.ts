import { Component, Inject } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CompanyModel } from '../../models/company/company.model';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';

@Component({
  selector: 'app-expired-dialog',
  templateUrl: './expired-dialog.component.html',
  styleUrls: ['./expired-dialog.component.scss']
})
export class ExpiredDialogComponent {
  private unsubscribe: Subject<void> = new Subject();
  companyData!: CompanyModel;

  constructor(
    private store: Store, 
    private dialogref: MatDialogRef<ExpiredDialogComponent>, 
    @Inject(MAT_DIALOG_DATA) public productName: string
  ) {
    this.store.select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(comp => { if (comp) this.companyData = comp })
  }

  closepop(){
    this.dialogref.close()
  }
}
