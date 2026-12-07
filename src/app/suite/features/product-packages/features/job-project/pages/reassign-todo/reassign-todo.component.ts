import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { Subject, startWith, map, takeUntil } from 'rxjs';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { environment } from 'src/environments/environments';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { ToastrService } from 'ngx-toastr';
import * as TodoActions from '@store/todo.store'

interface TeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  photoURL: string;
  avatarText: string;
  assigned?: boolean;
}

interface format{
  list: any[];
  todo: any;
}

@Component({
  selector: 'app-reassign-todo',
  templateUrl: './reassign-todo.component.html',
  styleUrls: ['./reassign-todo.component.scss']
})
export class ReassignTodoComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  lists: any = [
    {name: '', selected: true},
    {name: '', selected: true},
    {name: '', selected: false},
    {name: '', selected: false},
    {name: '', selected: false},
    {name: '', selected: false},
  ];
  userId: any;
  userTeamMembers: TeamMember[] = [];
  originalUserTeamMembers: TeamMember[] = [];

  listLoading: boolean = true;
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
            selected: this.data.list.find((el: any) => user.Id == el.Id ) ? true : false,
            assigned: this.data.list.find((el: any) => user.Id == el.Id ) ? true : false,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(0,1)}`,
          } as TeamMember)
      )
    ),
  );
  colors!: string[];
  loading: boolean = false;

  constructor(
    private dialogref: MatDialogRef<AddTeamMembersComponent>,
    private member$: MeetingService,  
    private todo$: TodoService,
    private toastr: ToastrService,
    private store: Store,
    @Inject(MAT_DIALOG_DATA) private data: format
  ){
     console.log(data);
    
    this.store
    .select(selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe((comp: any) => {
      this.userId = comp.user.Id;
      // this.userEmail = comp.user.Email;
    }); 
  }

  ngOnInit(): void{
    this.userTenantTeamMembers$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((el: any) => {this.userTeamMembers = el, this.originalUserTeamMembers = el, this.listLoading = false,
       console.log(el);
      this.colors = getRandomColor(this.originalUserTeamMembers.length);
    })
  }

  select(user: any){
    user.selected = !user.selected
  }

  save(){
    let list: TeamMember[] = []
    this.userTeamMembers.filter((e)=> e.selected ? list.push(e): null)
    if(list.length == 0){
      this.toastr.warning('Please select at least one member to assign todo', 'Warning')
      return
    }
    this.loading = true

    let payload = {
      UserIds: list.map(e=> e.id),
      ExternalMemberEmail: []
    }

    this.todo$.assignUsertoTodo(this.data.todo['Id'], payload)
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe({
      next: res =>{
        this.loading = false
        if(res['ResponseCode'] == '200'){
          this.toastr.success(this.data.todo['TodoSummary'] + ' todo was successfully reassigned', 'Success')
          this.store.dispatch(TodoActions.fetchTodosByUserId({ userId: this.userId, page:{
            pageNumber: 1,
            pageSize: 100
          }  }))
          this.dialogref.close()
        }else{
          this.toastr.error(res['ResponseMessage'], 'Error')
        }
      }, error: err =>{
        this.loading = false
        this.toastr.error(err.error['ResponseMessage'], 'Error')
      }
    })

    // this.dialogref.close(list)
  }

  close(){
    this.dialogref.close()
  }

  searchUser(search: string){
    this.userTeamMembers = this.originalUserTeamMembers
    if(search){
      this.userTeamMembers = this.userTeamMembers.filter((el: any)=> el.name.toLowerCase().includes(search.toLowerCase()) || el.email.toLowerCase().includes(search.toLowerCase()))
      return
    }
  }

  random_bg_color() {
    var x = Math.floor(Math.random() * 256);
    var y = Math.floor(Math.random() * 256);
    var z = Math.floor(Math.random() * 256);
    var bgColor = "rgb(" + x + "," + y + "," + z + ")";
  
    let doc = document.getElementsByClassName('txt');
    
    // doc ? doc.style.background = bgColor : null
  }
}
