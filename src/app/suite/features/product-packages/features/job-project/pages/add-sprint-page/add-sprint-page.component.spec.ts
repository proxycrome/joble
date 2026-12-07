import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddSprintPageComponent } from './add-sprint-page.component';

describe('AddSprintPageComponent', () => {
  let component: AddSprintPageComponent;
  let fixture: ComponentFixture<AddSprintPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddSprintPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddSprintPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
