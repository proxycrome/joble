import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiWikiComponent } from './ai-wiki.component';

describe('AiWikiComponent', () => {
  let component: AiWikiComponent;
  let fixture: ComponentFixture<AiWikiComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiWikiComponent]
    });
    fixture = TestBed.createComponent(AiWikiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
