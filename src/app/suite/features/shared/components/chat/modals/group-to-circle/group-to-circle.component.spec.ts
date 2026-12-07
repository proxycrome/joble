import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupToCircleComponent } from './group-to-circle.component';

describe('GroupToCircleComponent', () => {
  let component: GroupToCircleComponent;
  let fixture: ComponentFixture<GroupToCircleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GroupToCircleComponent]
    });
    fixture = TestBed.createComponent(GroupToCircleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
