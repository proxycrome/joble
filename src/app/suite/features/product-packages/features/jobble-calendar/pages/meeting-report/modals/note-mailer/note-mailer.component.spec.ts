import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoteMailerComponent } from './note-mailer.component';

describe('NoteMailerComponent', () => {
  let component: NoteMailerComponent;
  let fixture: ComponentFixture<NoteMailerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoteMailerComponent]
    });
    fixture = TestBed.createComponent(NoteMailerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
