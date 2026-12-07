import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EfficiencyScoreSharerComponent } from './efficiency-score-sharer.component';

describe('EfficiencyScoreSharerComponent', () => {
  let component: EfficiencyScoreSharerComponent;
  let fixture: ComponentFixture<EfficiencyScoreSharerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EfficiencyScoreSharerComponent]
    });
    fixture = TestBed.createComponent(EfficiencyScoreSharerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
