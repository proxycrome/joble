import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IntegrationConnectorComponent } from './integration-connector.component';

describe('IntegrationConnectorComponent', () => {
  let component: IntegrationConnectorComponent;
  let fixture: ComponentFixture<IntegrationConnectorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [IntegrationConnectorComponent]
    });
    fixture = TestBed.createComponent(IntegrationConnectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
