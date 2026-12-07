import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Socket } from 'ngx-socket-io';
import { environment } from 'src/environments/environments';
import * as AuthActions from '@store/auth.store';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class SocketService extends Socket {
  token = '';
  refToken = '';


  constructor(private store: Store) {
    // super({ url: environment.chatBase, options: { /* other socket options */ } });
    let token = '';
    let refToken = '';
    super({
      url: environment.chatBase,
      // options: {
      // query: { token: token },
      //   transportOptions: {
      //     transport: ['websocket'],
      //     polling: {
      //       extraHeaders: {
      //         Authorization: `Bearer `,
      //       },
      //     },
      //   },
      // },
    });


  }
  getToken() {
    return this.token;
  }

  getRefToken() {
    return this.refToken;
  }
}
