import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditSprintPageComponent } from './edit-sprint-page.component';

describe('EditSprintPageComponent', () => {
  let component: EditSprintPageComponent;
  let fixture: ComponentFixture<EditSprintPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditSprintPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditSprintPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
