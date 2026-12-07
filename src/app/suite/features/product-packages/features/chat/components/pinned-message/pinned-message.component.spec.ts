import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PinnedMessageComponent } from './pinned-message.component';

describe('PinnedMessageComponent', () => {
  let component: PinnedMessageComponent;
  let fixture: ComponentFixture<PinnedMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PinnedMessageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PinnedMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
