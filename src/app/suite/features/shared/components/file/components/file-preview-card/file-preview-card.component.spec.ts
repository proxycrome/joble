import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilePreviewCardComponent } from './file-preview-card.component';

describe('FilePreviewCardComponent', () => {
  let component: FilePreviewCardComponent;
  let fixture: ComponentFixture<FilePreviewCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FilePreviewCardComponent]
    });
    fixture = TestBed.createComponent(FilePreviewCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
