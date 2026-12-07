import { Injectable, inject } from '@angular/core';
import { Socket } from 'ngx-socket-io';
import { AuthService } from '../services/auth.service';
import { environment } from 'src/environments/environments';
import { CookieService } from 'ngx-cookie-service';
import { Store } from '@ngrx/store';
import * as AuthStore from '@store/auth.store';
import { take } from 'rxjs';

@Injectable()
export class ChatSocket extends Socket {
  constructor() {
    const store = inject(Store);
    const cookie = inject(CookieService);
    const authService = inject(AuthService);
    super({
      url: `${environment.chatBase}`,
      options: {
        transports: ['websocket'],
        auth: (connect: (data: any) => void) => {
          store
            .select(AuthStore.selectCurrentUser)
            .pipe(take(1))
            .subscribe((user) => {
              const authorization = user?.AccessToken ?? cookie.get('token');
              connect({ authorization });
            });
        },
      },
    });
  }
}
