import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PinnedMessageLogComponent } from './pinned-message-log.component';

describe('PinnedMessageLogComponent', () => {
  let component: PinnedMessageLogComponent;
  let fixture: ComponentFixture<PinnedMessageLogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PinnedMessageLogComponent]
    });
    fixture = TestBed.createComponent(PinnedMessageLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
