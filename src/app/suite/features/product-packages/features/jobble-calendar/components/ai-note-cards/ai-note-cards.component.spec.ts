import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiNoteCardsComponent } from './ai-note-cards.component';

describe('AiNoteCardsComponent', () => {
  let component: AiNoteCardsComponent;
  let fixture: ComponentFixture<AiNoteCardsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiNoteCardsComponent]
    });
    fixture = TestBed.createComponent(AiNoteCardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
