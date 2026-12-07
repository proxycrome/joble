import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddTodoTwoPageComponent } from './add-todo-two-page.component';

describe('AddTodoTwoPageComponent', () => {
  let component: AddTodoTwoPageComponent;
  let fixture: ComponentFixture<AddTodoTwoPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddTodoTwoPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddTodoTwoPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
