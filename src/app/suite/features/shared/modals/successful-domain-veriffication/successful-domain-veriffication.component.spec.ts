/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { SuccessfulDomainVerifficationComponent } from './successful-domain-veriffication.component';

describe('SuccessfulDomainVerifficationComponent', () => {
  let component: SuccessfulDomainVerifficationComponent;
  let fixture: ComponentFixture<SuccessfulDomainVerifficationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SuccessfulDomainVerifficationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SuccessfulDomainVerifficationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
