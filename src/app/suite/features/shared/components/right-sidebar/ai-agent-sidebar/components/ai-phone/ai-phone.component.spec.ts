import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiPhoneComponent } from './ai-phone.component';

describe('AiPhoneComponent', () => {
  let component: AiPhoneComponent;
  let fixture: ComponentFixture<AiPhoneComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiPhoneComponent]
    });
    fixture = TestBed.createComponent(AiPhoneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
