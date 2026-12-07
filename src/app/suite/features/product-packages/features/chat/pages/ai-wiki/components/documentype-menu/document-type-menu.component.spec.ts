import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentTypeMenuComponent } from './document-type-menu.component';

describe('DocumentypeMenuComponent', () => {
  let component: DocumentTypeMenuComponent;
  let fixture: ComponentFixture<DocumentTypeMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DocumentTypeMenuComponent],
    });
    fixture = TestBed.createComponent(DocumentTypeMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
