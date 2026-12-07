import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentsAccessComponent } from './departments-access.component';

describe('DepartmentsAccessComponent', () => {
  let component: DepartmentsAccessComponent;
  let fixture: ComponentFixture<DepartmentsAccessComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DepartmentsAccessComponent]
    });
    fixture = TestBed.createComponent(DepartmentsAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
