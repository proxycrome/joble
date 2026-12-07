import { Directive, OnInit } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subscription, map } from 'rxjs';

@Directive({ selector: '[onlynumber]' })
export class OnlyNumberDirective implements OnInit{

  subscription!: Subscription;

  constructor(private ngControl: NgControl) {}

  ngOnInit(): void {
    const control = this.ngControl.control!
    this.subscription = control.valueChanges.pipe(
      map(value => {
        if(value){
          const part = value.toString().replace(/[^0-9\.]+/g, "")
          return part.substr(0,1)
        }else{
          return value
        }
      })
    ).subscribe(v => control.setValue(v, { emitEvent: false }));
  }
}