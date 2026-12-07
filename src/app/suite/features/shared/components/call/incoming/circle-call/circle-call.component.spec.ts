import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CircleCallComponent } from './circle-call.component';

describe('CircleCallComponent', () => {
  let component: CircleCallComponent;
  let fixture: ComponentFixture<CircleCallComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CircleCallComponent]
    });
    fixture = TestBed.createComponent(CircleCallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
