import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileLayoutComponent } from './file-layout.component';

describe('FileLayoutComponent', () => {
  let component: FileLayoutComponent;
  let fixture: ComponentFixture<FileLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FileLayoutComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FileLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
