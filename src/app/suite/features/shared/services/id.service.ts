import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as authActions from '@store/auth.store';
import { BaseUrlService } from './base-url.service';

@Injectable({
  providedIn: 'root',
})
export class IdService {
  private userCompany: any;
  private authUser: any;
  private track: { [x: string]: any } = {};

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private base$: BaseUrlService,
    private store$: Store
  ) {
    this.store$
      .select(authActions.selectCurrentUserCompany)
      .subscribe((company) => {
        this.userCompany = company;
      });

    this.store$.select(authActions.selectCurrentUser).subscribe((user: any) => {
      this.authUser = user;
    });
  }

  private appendFrame(src: any): [HTMLIFrameElement, string] {
    const iframe = document.createElement('iframe');
    const id = `${Date.now()}${Math.ceil(Math.random() * 1e9)}`;
    iframe.id = `user-iframe-${id}`;
    iframe.style.display = 'none';
    (<HTMLIFrameElement>iframe).src = src;

    document.body.appendChild(iframe);
    return [iframe, id];
  }

  openId() {
    let subdomain = this.userCompany?.tenant?.Subdomain;

    if (this.authUser) {
      const link = `https://${subdomain}.id.${this.base$.getHostName()}/main/individual/profile`;
      const targetDomain = this.base$.getIFrameOnSubdomain(subdomain, 'id');

      // Create iFrame
      let [iFrame, id] = this.appendFrame(targetDomain);
      this.track[id] = setInterval(() => {
        let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
        if (iWindow) {
          clearInterval(this.track[id]);
          delete this.track[id];
          try {
            let msg = { key: 'tenantUser', data: this.authUser };
            iWindow.postMessage(JSON.stringify(msg), targetDomain);
            setTimeout(() => {
              console.log(targetDomain, 'posted check');
              window.open(link, '_blank');
            }, 500); // Optional
          } catch (e) {
            alert('Pls try again!');
          }
        }
      }, 1000); // Some delay
    }
  }
}
