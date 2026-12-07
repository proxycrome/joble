import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IntegrationAppCardComponent } from './integration-app-card.component';

describe('IntegrationAppCardComponent', () => {
  let component: IntegrationAppCardComponent;
  let fixture: ComponentFixture<IntegrationAppCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IntegrationAppCardComponent]
    });
    fixture = TestBed.createComponent(IntegrationAppCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
