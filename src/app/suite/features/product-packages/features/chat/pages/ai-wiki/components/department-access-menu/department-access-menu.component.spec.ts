import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentAccessMenuComponent } from './department-access-menu.component';

describe('DepartmentAccessMenuComponent', () => {
  let component: DepartmentAccessMenuComponent;
  let fixture: ComponentFixture<DepartmentAccessMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DepartmentAccessMenuComponent]
    });
    fixture = TestBed.createComponent(DepartmentAccessMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
