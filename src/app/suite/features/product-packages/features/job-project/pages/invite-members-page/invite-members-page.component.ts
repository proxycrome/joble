import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';

import { Subject } from 'rxjs/internal/Subject';
import { takeUntil } from 'rxjs'
import { environment } from 'src/environments/environments';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { ENTER, COMMA, SPACE } from '@angular/cdk/keycodes';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import { TeamMemberService } from 'src/app/suite/features/shared/services/team-member.service';

@Component({
  selector: 'app-invite-members-page',
  templateUrl: './invite-members-page.component.html',
  styleUrls: ['./invite-members-page.component.scss']
})
export class InviteMembersPageComponent {
  private unsubscribe: Subject<void> = new Subject();
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;

  isSelected = false;

  emails: any = [];
  persistedEmails: any = [];
  role = '';
  supportingText = '';

  invokerParentId: string = '';

  invokedBy = '';
  erroremail: string = '';

  constructor(private router: Router,
    private _ui: UiStateService,
    private user$: UserService,
    private toastr: ToastrService,
    private team$: TeamMemberService,
    private route: ActivatedRoute,) {
    setTimeout(() => {
      this._ui.toggleBackdropVisibility(true);
    }, 10);

    let currentUrl = this.router.url;
     console.log(currentUrl);


    if (currentUrl.includes('add-todo')) {
      this.invokedBy = 'add-todo';
      this.route.parent?.params.subscribe(params => this.invokerParentId = params['sprintId']);
    }
    else if (currentUrl.includes('add-sprint')) {
      this.invokedBy = 'add-sprint'
      this.route.parent?.params.subscribe(params => this.invokerParentId = params['projectId']);
    }

    else if (currentUrl.includes('project-dashboard')) {
      this.invokedBy = 'project-dashboard'
      this.route.parent?.params.subscribe(params => this.invokerParentId = params['projectId']);
    }

    else if (currentUrl.includes('/team/members/invite')) {
      this.invokedBy = 'team-dashboard'
    }

    else if (currentUrl.includes('/team/')) {
      this.invokedBy = 'project-team'
      this.invokerParentId = currentUrl.split('/')[5] + '/' + currentUrl.split('/')[6]
    }

    // Refetch Selected User Avatars
    this.user$.$selectedExternalMemberAvatars.subscribe((value: string[]) => {
      value ? this.emails = value: [],  console.log(this.emails);
    })
  }

  closeDialog() {
     console.log(this.invokerParentId);

    if (this.invokedBy === 'add-todo')
      this.router.navigate([`/suite/pkg/project/add-todo/${this.invokerParentId}`], { replaceUrl: true });

    else if (this.invokedBy === 'add-sprint')
      this.router.navigate([`/suite/pkg/project/add-sprint/${this.invokerParentId}`], { replaceUrl: true });

    else if (this.invokedBy === 'project-dashboard')
      this.router.navigate([`/suite/pkg/project/project-dashboard/${this.invokerParentId}`], { replaceUrl: true });

    else if (this.invokedBy === 'team-dashboard'){
      this.team$.invited.next(true)
      this.router.navigate([`/suite/pkg/project/team/members`], { replaceUrl: true });
    }
    else if (this.invokedBy == 'project-team')
      this.router.navigate([`/suite/pkg/project/team/${this.invokerParentId}`], { replaceUrl: true });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next()
    this.unsubscribe.complete();
    this._ui.toggleBackdropVisibility(false);
  }

  onSubmit() {
     console.log(this.emails);

    if (this.emails.length) {
      // let emailsArray: string[] = this.emails.trim().split(' ').join('').split(',');

      let noDuplicates: any = [];
      this.emails.forEach((e: string) => {
        if (e && e != '' && !noDuplicates.includes(e)) noDuplicates.push(e);
      });

      if (noDuplicates.length) {
        this.user$.updateSelectedExternalMemberAvatars(noDuplicates);

        if (this.invokedBy == 'add-sprint')
          this.toastr.info('External Team Members added', 'Added to Sprint');

        this.closeDialog();
      }
    }
  }
  examp: any;

  update(){
     console.log(this.examp, 'called');

    this.add()
  }

  add(event?: MatChipInputEvent) {
    const value = (event?.value || this.examp).trim();
    let emails: any = []

    emails = value.toString().split(',')

    emails.map((em: string) =>{
      // Add our email
      if (em) {
        var mailformat = /^[a-zA-Z0-9.!#$%&’*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/
  
        if(em.trim().match(mailformat)) this.emails.push(em);
        else {
          this.erroremail = 'Not a valid Email'
          setTimeout(() => {
            this.erroremail = '';
          }, 2000);
        }
      }
      // Clear the input value
      this.examp = ''
      event?.chipInput!.clear();
    })
  }

  remove(email: any,) {
    const index = this.emails.indexOf(email);
    if (index >= 0) {
      this.emails.splice(index, 1);
    }
  }

  edit(email: any, event: MatChipEditedEvent) {
    const value = event.value.trim();
    // Remove email if it no longer has a name
    if (!value) {
      this.remove(email);
      return;
    }

    // Edit existing email
    const index = this.emails.indexOf(email);
    if (index >= 0) {
      this.emails[index] = value;
    }
  }
}
