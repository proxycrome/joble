import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'members-listview',
  templateUrl: './members-listview.component.html',
  styleUrls: ['./members-listview.component.scss']
})
export class MembersListviewComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  @Input() teamMembers: any[] = []
  constructor(private router: Router) {}

  //  @Input() teamMembers: any[] = [
  //     {name: 'David Odoh', memberType: "admin"},
  //     {name: 'David Odoh', memberType: "lead"},
  //   ]

  gotochat(member: any) {
    this.router.navigate(['/suite/pkg/chat/dashboard'], { queryParams: { userid: member.Id } })
  }
}
