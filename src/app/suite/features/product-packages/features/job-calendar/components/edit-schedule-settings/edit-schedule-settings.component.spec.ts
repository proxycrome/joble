import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditScheduleSettingsComponent } from './edit-schedule-settings.component';

describe('EditScheduleSettingsComponent', () => {
  let component: EditScheduleSettingsComponent;
  let fixture: ComponentFixture<EditScheduleSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditScheduleSettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditScheduleSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
