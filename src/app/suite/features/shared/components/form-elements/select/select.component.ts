import { Component, Input } from '@angular/core';
import { environment } from 'src/environments/environments';
import { AuthService } from '../../../services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-select',
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss']
})
export class SelectComponent {
  @Input() width:string = '';
  openStatusList = false;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  statusList = [
    { name: 'Active', displayName: 'Active', color: '#1E8E3E'},
    { name: 'Away', displayName: 'Away', color: '#07c0ea' },
    { name: 'OutOfOffice', displayName: 'Out Of Office' , color: '#ed8936'},
    { name: 'Offline', displayName: 'Offline', color: '#d00543' },
  ];
  selectedStatus = this.statusList[0];

  constructor(private auth$: AuthService, private toastr: ToastrService) {
    this.auth$.getUserOnlineStatus().subscribe((res: any) => {
      let stat = this.statusList.find(i => i.name == res.Data)
      if(stat) this.selectedStatus = stat
    })
  }

  closeStatusMenu() { this.openStatusList = false }
  openStatusMenu() { this.openStatusList = !this.openStatusList }

  selectStatusOption(status: any) {
    this.selectedStatus = status;
    this.changeStatus()
    this.closeStatusMenu()
  }

  changeStatus(){
    this.auth$.updateUserOnlineStatus(this.selectedStatus.name)
    .subscribe({
      next: res => {
        this.toastr.success(res.ResponseMessage, 'Success')
      }, error: err =>{
        this.toastr.error(err.error.ResponseMessage || err.error.Data || err.error)
      }
    })
  }

}
