import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterContactMenuComponent } from './filter-contact-menu.component';

describe('FilterContactMenuComponent', () => {
  let component: FilterContactMenuComponent;
  let fixture: ComponentFixture<FilterContactMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FilterContactMenuComponent]
    });
    fixture = TestBed.createComponent(FilterContactMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
