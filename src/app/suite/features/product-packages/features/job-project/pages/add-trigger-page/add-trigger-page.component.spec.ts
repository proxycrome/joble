import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddTriggerPageComponent } from './add-trigger-page.component';

describe('AddTriggerPageComponent', () => {
  let component: AddTriggerPageComponent;
  let fixture: ComponentFixture<AddTriggerPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddTriggerPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddTriggerPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
