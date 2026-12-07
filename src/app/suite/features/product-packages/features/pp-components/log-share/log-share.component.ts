import { Component, Inject, Input } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { Subject, map, startWith, takeUntil } from 'rxjs';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { ShareActivity } from 'src/app/suite/features/shared/models/logs/activity-log.model';
import { ActivityLogService } from 'src/app/suite/features/shared/services/activity-log.service';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  photoURL: string;
  avatarText: string;
}

@Component({
  selector: 'log-share',
  templateUrl: './log-share.component.html',
  styleUrls: ['./log-share.component.scss']
})
export class LogShareComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  @Input() filter: any;

  userTenantTeamMembers$ = this.member$.getTeamMembers().pipe(
    startWith([]),
    map((data) =>
      data.map(
        (user) =>
          ({
            ...user,
            id: user.Id,
            email: user.Email,
            name: `${user.FirstName} ${user.LastName}`,
            photoURL: user.ProfilePictureUrl,
            selected: false,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(0,1)}`,
          } as MeetingTeamMember)
      )
    ),
  );
  colors!: string[];
  teamMemberLists: any = [];
  originalUserTeamMembers: any = [];
  listLoading: boolean = false;
  link: string = '';
  activityLoading: boolean = false;
  minDate = new Date().setDate(new Date().getDate() -7);
  maxDate = new Date()
  dateArray: Date[] = [new Date(this.minDate), this.maxDate];

  constructor(
    private member$: MeetingService,  
    private activity$: ActivityLogService,
    private toastr: ToastrService,
    private dialogall: MatDialog,
  ) {
    
  }

  ngOnInit(): void{
    this.userTenantTeamMembers$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((el: any) => {this.teamMemberLists = el, this.originalUserTeamMembers = el, this.listLoading = false,
      this.colors = getRandomColor(this.originalUserTeamMembers.length);
    })
  }

  searchUsers(term: string) {
    this.teamMemberLists = this.originalUserTeamMembers
    if(term){
      this.teamMemberLists = this.teamMemberLists.filter((el: any)=> el.name.toLowerCase().includes(term.toLowerCase()) || el.email.toLowerCase().includes(term.toLowerCase()))
      return
    }
  }

  filterbyDate(date: any){
    if(date) this.dateArray = date
  }

  shareLog(){
    let users = this.teamMemberLists.filter((a: any) => a.selected)
    if(!users.length) {
      this.toastr.warning('Select a Member to share log to')
      return
    }
    this.activityLoading = true
    let payload: ShareActivity = {
      UserIds: users.map((a: any) => a.id),
      AnyOneCanView: true,
      EventCategories: [],
      EndDate: this.dateArray[1],
      StartDate: this.dateArray[0]
    }

    this.activity$.shareActivity(payload).pipe(takeUntil(this.unsubscribe$))
    .subscribe({
      next: res =>{
        this.activityLoading = false
        if(res.ResponseCode == '200'){
          this.toastr.success(res.ResponseMessage, 'Success')
          this.link = res.Data
          // this.dialogall.closeAll()
        }
      }, error: err =>{
        this.activityLoading = false
        this.toastr.error(err?.error?.errorMessage || err.error, 'Error')
      }
    })
  }
}
