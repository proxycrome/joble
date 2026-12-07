import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatFormPillsComponent } from './mat-form-pills.component';

describe('MatFormPillsComponent', () => {
  let component: MatFormPillsComponent;
  let fixture: ComponentFixture<MatFormPillsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MatFormPillsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatFormPillsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
