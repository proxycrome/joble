import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogRecordingWidgetComponent } from './log-recording-widget.component';

describe('LogRecordingWidgetComponent', () => {
  let component: LogRecordingWidgetComponent;
  let fixture: ComponentFixture<LogRecordingWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogRecordingWidgetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogRecordingWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
