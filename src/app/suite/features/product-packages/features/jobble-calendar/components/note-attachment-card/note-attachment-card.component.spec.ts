import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoteAttachmentCardComponent } from './note-attachment-card.component';

describe('NoteAttachmentCardComponent', () => {
  let component: NoteAttachmentCardComponent;
  let fixture: ComponentFixture<NoteAttachmentCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NoteAttachmentCardComponent]
    });
    fixture = TestBed.createComponent(NoteAttachmentCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
