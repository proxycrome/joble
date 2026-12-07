import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormShareableLinkComponent } from './form-shareable-link.component';

describe('FormShareableLinkComponent', () => {
  let component: FormShareableLinkComponent;
  let fixture: ComponentFixture<FormShareableLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormShareableLinkComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormShareableLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
