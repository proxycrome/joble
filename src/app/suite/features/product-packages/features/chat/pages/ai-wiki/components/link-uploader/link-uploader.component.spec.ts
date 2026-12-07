import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkUploaderComponent } from './link-uploader.component';

describe('LinkUploaderComponent', () => {
  let component: LinkUploaderComponent;
  let fixture: ComponentFixture<LinkUploaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LinkUploaderComponent]
    });
    fixture = TestBed.createComponent(LinkUploaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
