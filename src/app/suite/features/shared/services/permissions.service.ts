import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentUserPermissions } from '@store/auth.store';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PermissionsService {
  private unsubscribe: Subject<void> = new Subject();
  permissionsList: string[] = [];

  constructor(
    private store$: Store
  ) { 
    this.store$.select(selectCurrentUserPermissions).pipe(takeUntil(this.unsubscribe))
    .subscribe((perm: any) => this.permissionsList = perm || [])
  }
  
  isPermitted(perm: string){
    if(this.permissionsList.length){
      if(this.permissionsList.includes('all')) return true
      else return this.permissionsList.includes(perm)
    } return false
  }
}
