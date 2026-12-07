import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'app-log-filter',
  templateUrl: './log-filter.component.html',
  styleUrls: ['./log-filter.component.scss']
})
export class LogFilterComponent {
  @Output() filter = new EventEmitter<any>();
  @Input() filters: any;

  application: string = 'Joble'
  allUsers: any[] = [];
  allUsersFilter: any[] = [];

  allTeams: any[] = [];
  allTeamsFilter: any[] = [];

  constructor(
    private store: Store
  ) {

  }

  filterMenu = [
    { name: 'Date', selected: 'Last Week', type: 'date' },
    { name: 'Activity Type', selected: 'All', type: 'activity' },
    // { name: 'Team Member', selected: 'All Members', type: 'member' },
    // { name: 'Team', selected: 'All Teams', type: 'team' },
  ];
  menuSelected: string = '';

  DATE = {
    type: 'date',
    name: 'Filter by Date',
    options: ['Today', 'Yesterday', 'This week', 'Last Week', 'This Month', 'Last Month', 'This Year', 'Last Year', 'All Time']
  };

  ACTIVITY = {
    type: 'activity',
    name: 'Choose Activity Type',
    options: [
      { icon: 'chat', name: 'Chat', selected: true },
      { icon: 'video', name: 'Meetings', selected: true },
      { icon: 'file', name: 'To-Dos', selected: true },
      { icon: 'calendar', name: 'Calendar', selected: true },
      { icon: 'call', name: 'Calls', selected: true },
    ]
  };

  MEMBERS = {
    type: 'member',
    name: 'Choose Team Members',
    options: this.allUsers
  }

  TEAMS = {
    type: 'team',
    name: 'Choose Team',
    options: this.allUsers
  }

  ngOnInit(): void {
    this.filterMenu[0].selected = this.filters.date
    let act = this.filters.event[0] == 'All' ? 'All' : `${this.filters.event.length} selected`;
    let mem = this.filters.member.length == 0 ? 'All Members' : `${this.filters.member.length} selected`;
    this.filterMenu[1].selected = act
    this.filterMenu[2].selected = mem


    if (act != 'All') {
      this.ACTIVITY.options.map((k: any) => {
        let a = this.filters.event.find((b: any) => b == k.name)
        a ? k.selected = true : k.selected = false
      })
    }

    if (mem != 'All Members') {
      this.MEMBERS.options.map((k: any) => {
        let a = this.filters.member.find((b: any) => b == k.userId)
        a ? k.selected = true : k.selected = false
      })
    }
  }

  selectActivity(act: any) {
    act.selected = !act.selected
    let i = 0

    this.ACTIVITY.options.map((e: any) => {
      if (e.selected) i++
    })
    this.filterMenu[1].selected = i == 5 ? 'All' : `${i} selected`
  }

  selectMember(act: any) {
    act.selected = !act.selected
    let i = 0

    this.MEMBERS.options.map((e: any) => {
      if (e.selected) i++
    })
    this.filterMenu[2].selected = i == this.allUsers.length ? 'All Members' : `${i} selected`
  }

  selectTeam(act: any) {
    act.selected = !act.selected
    let i = 0

    this.TEAMS.options.map((e: any) => {
      if (e.selected) i++
    })
    this.filterMenu[3].selected = i == this.allTeams.length ? 'All Teams' : `${i} selected`
  }

  SelectAllMembers() {
    let t = this.MEMBERS.options.filter(e => e.selected)
    if (t.length == this.allUsers.length) {
      this.MEMBERS.options.map((e: any) => {
        e.selected = false
      })
    } else {
      this.MEMBERS.options.map((e: any) => {
        e.selected = true
      })
    }
    let i = this.MEMBERS.options.filter(e => e.selected)
    this.filterMenu[2].selected = i.length == this.allUsers.length ? 'All Members' : `${i.length} selected`
  }

  SelectAllTeams() {
    let t = this.TEAMS.options.filter(e => e.selected)
    if (t.length == this.allUsers.length) {
      this.TEAMS.options.map((e: any) => {
        e.selected = false
      })
    } else {
      this.TEAMS.options.map((e: any) => {
        e.selected = true
      })
    }
    let i = this.TEAMS.options.filter(e => e.selected)
    this.filterMenu[2].selected = i.length == this.allUsers.length ? 'All teams' : `${i.length} selected`
  }

  allChecked() {
    let t = this.MEMBERS.options.filter(e => e.selected)
    return t.length == this.allUsers.length ? true : false
  }

  getRandColor(num: number) {
    const h = num;
    return `hsl(${h}deg, 50%, 40%)`;
  }

  keyword: string = '';

  searchUsers() {
    if (this.keyword) {
      this.allUsers = this.allUsersFilter.filter(e => {
        return e.fullName.toLowerCase().includes(this.keyword.toLowerCase())
      })
    } else {
      this.allUsers = this.allUsersFilter
    }
    this.MEMBERS.options = this.allUsers
  }

  keyword2: string = '';
  searchTeams() {
    if (this.keyword) {
      this.allTeams = this.allTeamsFilter.filter(e => {
        return e.fullName.toLowerCase().includes(this.keyword.toLowerCase())
      })
    } else {
      this.allTeams = this.allTeamsFilter
    }
    this.MEMBERS.options = this.allTeams
  }

  applyFilter() {
    let act = this.ACTIVITY.options.filter(e => e.selected);
    let mem = this.MEMBERS.options.filter(e => e.selected);
    let team = this.MEMBERS.options.filter(e => e.selected);
    let fil = {
      date: this.filterMenu[0].selected == 'All Time' ? 'All' : this.filterMenu[0],
      event: act.length == 5 ? ['All'] : act.map(a => a.name.replace(/\s/g, '')),
      // member: mem.length == this.allUsersFilter.length ? [] : mem.map(a => a.userId),
      // team: team.length == this.allTeams.length ? [] : team.map(a => a.id)
    }
    this.filter.emit(fil)
  }
}
