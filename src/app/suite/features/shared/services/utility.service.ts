import { Injectable } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatSnackBar } from '@angular/material/snack-bar';
import { environment } from '../../../../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  getAPI(api: any) {
    if (api.toLowerCase() == 'chatapi') {
      return environment.chatApi
    }
    return 'api not specified';
  }
  error_messages: any;
  displayAlertDialog(arg0: { data: { title: string; message: string; dismiss_text: string; action_text: string; action: () => void; }; }) {
    // throw new Error('Method not implemented.');
  }
  scrollToElement(arg0: string, arg1: number) {
    //
  }
  unsubscribeAll(arg0: import("rxjs").Subscription[]) {
    //
  }

  constructor(private msb: MatSnackBar, private mbSheet: MatBottomSheet) { }
  showSnackbar(message: string) {
    this.msb.open(message, 'X', { duration: 4000 })
  }

}
