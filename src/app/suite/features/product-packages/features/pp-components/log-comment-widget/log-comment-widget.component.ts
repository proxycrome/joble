import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as TodoActions from '@store/todo.store'
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';


@Component({
  selector: 'log-comment-widget',
  templateUrl: './log-comment-widget.component.html',
  styleUrls: ['./log-comment-widget.component.scss']
})
export class LogCommentWidgetComponent {
  @Input() data: any;
  private unsubscribe: Subject<void> = new Subject();
  
  constructor(private router: Router, private store$: Store, private todo$: TodoService, private toastr$: ToastrService) {}

  goToEvent(eventKey: string, eventId: string) {
    if (eventKey === 'Sprint') 
      this.router.navigate(['/suite/pkg/project/sprint/'+eventId])
    if (eventKey === 'Project') 
      this.router.navigate(['/suite/pkg/project/project-dashboard/'+eventId])
    if (eventKey === 'Activity')
      this.router.navigate(['/suite/pkg/log/activity'])
    if(eventKey === 'Todo')
      this.gototodo()
  }

  gototodo(){
    this.store$.select(TodoActions.selectTodoById(this.data.Notification.EventId))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((res) =>{
      if(res){
        this.todo$.updateTodoDetailCtrl(true);
        this.todo$.updateTodoDetailList({ selectedId: res.Id, list: [res] })
      }else{
        this.toastr$.error('Todo not found', 'Error')
      }
    })
  }
}
