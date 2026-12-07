import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiActionCardsComponent } from './ai-action-cards.component';

describe('AiActionCardsComponent', () => {
  let component: AiActionCardsComponent;
  let fixture: ComponentFixture<AiActionCardsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiActionCardsComponent]
    });
    fixture = TestBed.createComponent(AiActionCardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
