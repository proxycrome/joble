import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogShareComponent } from './log-share.component';

describe('LogShareComponent', () => {
  let component: LogShareComponent;
  let fixture: ComponentFixture<LogShareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogShareComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogShareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
