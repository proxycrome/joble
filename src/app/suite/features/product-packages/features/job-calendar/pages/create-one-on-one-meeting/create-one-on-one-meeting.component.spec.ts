import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateOneOnOneMeetingComponent } from './create-one-on-one-meeting.component';

describe('CreateOneOnOneMeetingComponent', () => {
  let component: CreateOneOnOneMeetingComponent;
  let fixture: ComponentFixture<CreateOneOnOneMeetingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateOneOnOneMeetingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateOneOnOneMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
