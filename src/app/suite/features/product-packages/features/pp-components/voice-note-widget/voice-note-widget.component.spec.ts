import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoiceNoteWidgetComponent } from './voice-note-widget.component';

describe('VoiceNoteWidgetComponent', () => {
  let component: VoiceNoteWidgetComponent;
  let fixture: ComponentFixture<VoiceNoteWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VoiceNoteWidgetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VoiceNoteWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
