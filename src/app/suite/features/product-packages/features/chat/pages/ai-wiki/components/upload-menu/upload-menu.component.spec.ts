import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadMenuComponent } from './upload-menu.component';

describe('UploadMenuComponent', () => {
  let component: UploadMenuComponent;
  let fixture: ComponentFixture<UploadMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UploadMenuComponent]
    });
    fixture = TestBed.createComponent(UploadMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
