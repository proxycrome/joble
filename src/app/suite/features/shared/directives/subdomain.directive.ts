import { Directive, OnDestroy, OnInit } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subscription } from 'rxjs';
import { map } from 'rxjs/operators';

@Directive({
  selector: '[subdomain]',
})
export class SubDomainDirective  implements OnInit, OnDestroy {
 
  private subscription!: Subscription;

  constructor(private ngControl: NgControl) {
  }

  ngOnInit() {
    const control = this.ngControl.control!;
    this.subscription = control.valueChanges.pipe(
      map(value =>{
        if(value){
          const part = value.toString().replace(/\s/g, '').toLowerCase()
          return part
        }else{
          return value
        }
      })
    ).subscribe(v=> control.setValue(v, {emitEvent: false}))
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
