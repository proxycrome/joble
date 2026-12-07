import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportContactsErrorComponent } from './import-contacts-error.component';

describe('ImportContactsErrorComponent', () => {
  let component: ImportContactsErrorComponent;
  let fixture: ComponentFixture<ImportContactsErrorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ImportContactsErrorComponent]
    });
    fixture = TestBed.createComponent(ImportContactsErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
