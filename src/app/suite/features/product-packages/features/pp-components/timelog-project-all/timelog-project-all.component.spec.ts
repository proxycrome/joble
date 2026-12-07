import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelogProjectAllComponent } from './timelog-project-all.component';

describe('TimelogProjectAllComponent', () => {
  let component: TimelogProjectAllComponent;
  let fixture: ComponentFixture<TimelogProjectAllComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TimelogProjectAllComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimelogProjectAllComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
