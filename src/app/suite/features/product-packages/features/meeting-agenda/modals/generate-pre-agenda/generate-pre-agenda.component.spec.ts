import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneratePreAgendaComponent } from './generate-pre-agenda.component';

describe('GeneratePreAgendaComponent', () => {
  let component: GeneratePreAgendaComponent;
  let fixture: ComponentFixture<GeneratePreAgendaComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GeneratePreAgendaComponent]
    });
    fixture = TestBed.createComponent(GeneratePreAgendaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
