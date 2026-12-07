import { Location } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-add-external-meeting',
  templateUrl: './add-external-meeting.component.html',
  styleUrls: ['./add-external-meeting.component.scss'],
})
export class AddExternalMeetingComponent implements OnDestroy {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  tenants$: Observable<any>;

  constructor(
    private location: Location,
    private store: Store,
    private actions$: Actions,
  ) {
    this.initTenantUsers();
    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  goBack() {
    this.location.back();
  }

  initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        const tenantId: string = comp.tenant.Id;
        if (tenantId)
          this.store.dispatch(UserActions.getTenantUsers({ tenantId }));
      });
  }

  updateFormValue(field: string, value: string | number | boolean) {
    // this.form.get(field)?.setValue(value);
  }
}
