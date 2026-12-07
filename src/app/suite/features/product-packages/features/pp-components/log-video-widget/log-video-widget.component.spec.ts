import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogVideoWidgetComponent } from './log-video-widget.component';

describe('LogVideoWidgetComponent', () => {
  let component: LogVideoWidgetComponent;
  let fixture: ComponentFixture<LogVideoWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogVideoWidgetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogVideoWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
