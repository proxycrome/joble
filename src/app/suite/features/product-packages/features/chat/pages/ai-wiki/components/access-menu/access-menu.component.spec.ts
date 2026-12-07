import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccessMenuComponent } from './access-menu.component';

describe('AccessMenuComponent', () => {
  let component: AccessMenuComponent;
  let fixture: ComponentFixture<AccessMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AccessMenuComponent]
    });
    fixture = TestBed.createComponent(AccessMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
