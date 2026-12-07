import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogCommentWidgetComponent } from './log-comment-widget.component';

describe('LogCommentWidgetComponent', () => {
  let component: LogCommentWidgetComponent;
  let fixture: ComponentFixture<LogCommentWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogCommentWidgetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogCommentWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
