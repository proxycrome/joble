import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BackdropOneComponent } from './backdrop-one.component';

describe('BackdropOneComponent', () => {
  let component: BackdropOneComponent;
  let fixture: ComponentFixture<BackdropOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BackdropOneComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BackdropOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
