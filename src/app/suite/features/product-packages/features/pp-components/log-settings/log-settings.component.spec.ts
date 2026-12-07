import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogSettingsComponent } from './log-settings.component';

describe('LogSettingsComponent', () => {
  let component: LogSettingsComponent;
  let fixture: ComponentFixture<LogSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogSettingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
