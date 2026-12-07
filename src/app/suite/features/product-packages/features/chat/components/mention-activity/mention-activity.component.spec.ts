import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MentionActivityComponent } from './mention-activity.component';

describe('MentionActivityComponent', () => {
  let component: MentionActivityComponent;
  let fixture: ComponentFixture<MentionActivityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MentionActivityComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MentionActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
