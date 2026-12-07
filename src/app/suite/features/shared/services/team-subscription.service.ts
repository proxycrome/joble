import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TeamSubscriptionService {

  subject = new BehaviorSubject<any[]>([]);
  selectedTeamMembers$ = this.subject.asObservable();
  
  teamsubject = new BehaviorSubject<any[]>([]);
  selectedTeams$ = this.teamsubject.asObservable();
  
  asidesubject = new BehaviorSubject<boolean>(false);
  $openTeamAside = this.asidesubject.asObservable();
  
  constructor() { }
}
