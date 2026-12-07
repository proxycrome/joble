import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AuthStore from '@store/auth.store';
import { combineLatest, take } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SsoService {
  constructor(private readonly store: Store) {}

  // authorize(link: string) {
  //   const userCompany$ = this.store.select(AuthStore.selectCurrentUserCompany);
  //   const authUser$ = this.store.select(AuthStore.selectCurrentUser);

  //   combineLatest([userCompany$, authUser$])
  //     .pipe(take(1))
  //     .subscribe(([userCompany, authUser]) => {
  //       if (userCompany && authUser) {
  //         let subdomain = userCompany?.tenant?.Subdomain;
  //       }
  //     });

  //   if (this.authUser) {
  //     const link = `https://${subdomain}.id.${this.base$.getHostName()}/#/main/individual/profile`;
  //     const targetDomain = this.base$.getIFrameOnSubdomain(subdomain, 'id');

  //     // Create iFrame
  //     let iFrame = this.appendFrame(targetDomain);
  //     setTimeout(() => {
  //       let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
  //       if (iWindow) {
  //         try {
  //           let msg = { key: 'tenantUser', data: this.authUser };
  //           iWindow.postMessage(JSON.stringify(msg), targetDomain);
  //           setTimeout(() => {
  //             this.ngZone.run(() => {
  //               window.open(link, '_blank');
  //             });
  //             console.log(targetDomain, 'posted check');
  //           }, 200); // Optional
  //         } catch (e) {
  //           alert('Pls try again!');
  //         }
  //       }
  //     }, 1000); // Some delay
  //   }
  // }

  private webSSO() {}
}
