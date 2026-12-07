import { Component, Input, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store'
import * as TodoActions from '@store/todo.store'
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';

@Component({
  selector: 'app-main-card',
  templateUrl: './main-card.component.html',
  styleUrls: ['./main-card.component.scss']
})
export class MainCardComponent {
  @Input() data: any;
  @Input() cardType: any;
  @Input() timeVariation: string = 'Older';
  private unsubscribe: Subject<void> = new Subject();

  replying = false;
  nofifUser: any;

  cardTypes = [
    // 'comment',
    // 'accessRquest',
    // 'file'
  ]
  image: string = '';

  constructor(
    private store$: Store,
    private todo$: TodoService,
    private router: Router,
    private toastr$: ToastrService,
  ) {
    // this.initTenantUser();
  }

  ngOnChanges(simple: SimpleChanges): void {
    this.data = simple['data'].currentValue
    this.nofifUser = this.data?.Notification?.CreatedByProfileDetails || {FirstName: 'Meeting', LastName: 'Calendar'};
    this.image =  this.data?.Notification?.CreatedByProfileDetails ? 'data:image/png;base64,' + this.data?.Notification?.CreatedByProfileDetails?.ProfileUrl : 'assets/icons/calender-icon.png';
  }

  // initTenantUser() {
  //   this.store$
  //     .select(AuthActions.selectCurrentUserProfile)
  //     .pipe(takeUntil(this.unsubscribe))
  //     .subscribe((comp: any) => {
  //       // let tenantId: string = comp.tenant.Id;
  //       this.nofifUser = comp
  //       // if (tenantId)
  //       //     this.store$.dispatch(UserActions.searchTeamMembers({nameParam: ''}));
  //     });
  // }

  goto(){
    if(this.cardType == 'Todo'){
      this.store$.select(TodoActions.selectTodoById(this.data.Notification.EventId))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) =>{
        if(res){
          this.todo$.updateTodoDetailList({ selectedId: res.Id, list: [res] })
          this.todo$.updateTodoDetailCtrl(true);
        }else{
          this.toastr$.error('Todo not found', 'Error')
        }
      })
    }else if(this.cardType == 'Calender'){
      this.router.navigate(['/suite/pkg/calendar'], {queryParams: {activeTab : 'calendar'}} )
    } else if(this.cardType == 'Trigger'){
      this.router.navigate(['/suite/pkg/calendar'], {queryParams: {activeTab : 'calendar'}} )
    }
  }
}
