import { Component, EventEmitter, Output, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-settings-sidebar',
  templateUrl: './settings-sidebar.component.html',
  styleUrls: ['./settings-sidebar.component.scss']
})
export class SettingsSidebarComponent {
  @Output() selectedMenu = new EventEmitter()
  private router$ = inject(ActivatedRoute);
  private router = inject(Router)

  settingsMenu: any = [
    {icon: 'ph ph-user-circle', name: 'User Profile'},
    {icon: 'ph ph-globe', name: 'Localization'},
    {icon: 'ph ph-lock-simple', name: 'Security'},
    // {icon: 'ph ph-phone', name: 'Phone Number'},
    {icon: 'ph ph-sort-ascending', name: 'Activity Log'},
  ];

  selected: string = 'User Profile'

  ngOnInit(): void{
    this.router$.queryParams.subscribe({
      next: param => {
        if(param['menu']){
          this.selectedMenu.emit(param['menu'])
          this.selected = param['menu']
        }
      }
    })
  }

  selectMenu(setting: any){
    this.selected = setting.name
    // this.selectedMenu.emit(setting.name)
    this.router.navigate(['/suite/pkg/project/settings'], {queryParams: {menu: setting.name}})
  }
}
