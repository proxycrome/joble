import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatOulineFormComponent } from './mat-ouline-form.component';

describe('MatOulineFormComponent', () => {
  let component: MatOulineFormComponent;
  let fixture: ComponentFixture<MatOulineFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MatOulineFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatOulineFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
