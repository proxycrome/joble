import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavTabItemComponent } from './nav-tab-item.component';

describe('NavTabItemComponent', () => {
  let component: NavTabItemComponent;
  let fixture: ComponentFixture<NavTabItemComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NavTabItemComponent]
    });
    fixture = TestBed.createComponent(NavTabItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
