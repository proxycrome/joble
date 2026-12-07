import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgendaModalComponent } from './agenda-modal.component';

describe('AgendaModalComponent', () => {
  let component: AgendaModalComponent;
  let fixture: ComponentFixture<AgendaModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AgendaModalComponent]
    });
    fixture = TestBed.createComponent(AgendaModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
