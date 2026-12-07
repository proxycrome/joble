import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareUrlModalComponent } from './share-url-modal.component';

describe('ShareUrlModalComponent', () => {
  let component: ShareUrlModalComponent;
  let fixture: ComponentFixture<ShareUrlModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShareUrlModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShareUrlModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
