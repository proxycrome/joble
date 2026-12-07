import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DateDividerComponent } from './date-divider.component';

describe('DateDividerComponent', () => {
  let component: DateDividerComponent;
  let fixture: ComponentFixture<DateDividerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DateDividerComponent]
    });
    fixture = TestBed.createComponent(DateDividerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
