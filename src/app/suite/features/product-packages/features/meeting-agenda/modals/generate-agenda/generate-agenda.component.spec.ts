import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateAgendaComponent } from './generate-agenda.component';

describe('GenerateAgendaComponent', () => {
  let component: GenerateAgendaComponent;
  let fixture: ComponentFixture<GenerateAgendaComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GenerateAgendaComponent]
    });
    fixture = TestBed.createComponent(GenerateAgendaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
