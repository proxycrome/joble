// Angular
import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
// RXJS
import { Subject } from 'rxjs/internal/Subject';
import { Observable, takeUntil } from 'rxjs';
import * as UserActions from '@store/user.store';
import * as AuthActions from '@store/auth.store';
// NGRX
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Location } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';

@Component({
  selector: 'members-gridview',
  templateUrl: './members-gridview.component.html',
  styleUrls: ['./members-gridview.component.scss']
})
export class MembersGridviewComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;


  @Input() teamMembers: any[] = [];
  constructor(private router: Router) {}

  gotochat(member: any) {
    this.router.navigate(['/suite/pkg/chat/dashboard'], { queryParams: { userid: member.Id } })
  }
  //  @Input() teamMembers: any[] = [
  //     {name: 'David Odoh', memberType: "admin"},
  //     {name: 'David Odoh', memberType: "lead"},
  //   ];

}
