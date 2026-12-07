import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProposalActionsComponent } from './proposal-actions.component';

describe('ProposalActionsComponent', () => {
  let component: ProposalActionsComponent;
  let fixture: ComponentFixture<ProposalActionsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProposalActionsComponent]
    });
    fixture = TestBed.createComponent(ProposalActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
