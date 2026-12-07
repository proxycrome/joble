import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignActivityCardComponent } from './campaign-activity-card.component';

describe('CampaignActivityCardComponent', () => {
  let component: CampaignActivityCardComponent;
  let fixture: ComponentFixture<CampaignActivityCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CampaignActivityCardComponent]
    });
    fixture = TestBed.createComponent(CampaignActivityCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
