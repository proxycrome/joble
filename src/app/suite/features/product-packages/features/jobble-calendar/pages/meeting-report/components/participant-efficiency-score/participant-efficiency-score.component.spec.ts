import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParticipantEfficiencyScoreComponent } from './participant-efficiency-score.component';

describe('ParticipantEfficiencyScoreComponent', () => {
  let component: ParticipantEfficiencyScoreComponent;
  let fixture: ComponentFixture<ParticipantEfficiencyScoreComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ParticipantEfficiencyScoreComponent]
    });
    fixture = TestBed.createComponent(ParticipantEfficiencyScoreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
