import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimeStatCardOneComponent } from './time-stat-card-one.component';

describe('TimeStatCardOneComponent', () => {
  let component: TimeStatCardOneComponent;
  let fixture: ComponentFixture<TimeStatCardOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TimeStatCardOneComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimeStatCardOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
