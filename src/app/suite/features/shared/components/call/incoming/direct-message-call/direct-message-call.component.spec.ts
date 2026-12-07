import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectMessageCallComponent } from './direct-message-call.component';

describe('DirectMessageCallComponent', () => {
  let component: DirectMessageCallComponent;
  let fixture: ComponentFixture<DirectMessageCallComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DirectMessageCallComponent]
    });
    fixture = TestBed.createComponent(DirectMessageCallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
