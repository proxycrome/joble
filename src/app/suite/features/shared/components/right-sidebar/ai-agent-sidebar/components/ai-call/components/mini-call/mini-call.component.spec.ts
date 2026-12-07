import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiniCallComponent } from './mini-call.component';

describe('MiniCallComponent', () => {
  let component: MiniCallComponent;
  let fixture: ComponentFixture<MiniCallComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MiniCallComponent]
    });
    fixture = TestBed.createComponent(MiniCallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
