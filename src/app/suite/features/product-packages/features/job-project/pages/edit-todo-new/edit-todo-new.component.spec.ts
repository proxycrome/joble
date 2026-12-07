import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTodoNewComponent } from './edit-todo-new.component';

describe('EditTodoNewComponent', () => {
  let component: EditTodoNewComponent;
  let fixture: ComponentFixture<EditTodoNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditTodoNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditTodoNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
