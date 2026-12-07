import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoticeActivityComponent } from './notice-activity.component';

describe('NoticeActivityComponent', () => {
  let component: NoticeActivityComponent;
  let fixture: ComponentFixture<NoticeActivityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NoticeActivityComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NoticeActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
