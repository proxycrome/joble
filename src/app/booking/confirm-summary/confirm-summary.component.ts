import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-confirm-summary',
  templateUrl: './confirm-summary.component.html',
  styleUrls: ['./confirm-summary.component.scss']
})
export class ConfirmSummaryComponent {
  private unsubscribe$: Subject<void> = new Subject();
  @Output() next: EventEmitter<any> = new EventEmitter<any>();
  @Input() data: any;
  @Input() date: any;
  @Input() time: any;
  @Input() guests: any;
  @Input() timezone: any;
  @Input() type: string = 'new';
  copied!: boolean;

  constructor(private snackBar: MatSnackBar) {
    
  }

  copy(meta: any){
    this.copied = true
    setTimeout(() => {
      this.copied = false
    }, 1000);
    
    if(meta){
      this.snackBar.open('Copied Successful', 'Dismiss', {
        duration: 2000
      })
    }
  }
}
