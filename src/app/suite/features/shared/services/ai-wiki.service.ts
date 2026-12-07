import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { TeamModel } from '../models/team/team.model';

@Injectable({
  providedIn: 'root',
})
export class AiWikiService {
  departmentAccess$ = new BehaviorSubject<string[]>([]);
  constructor() {}
}
