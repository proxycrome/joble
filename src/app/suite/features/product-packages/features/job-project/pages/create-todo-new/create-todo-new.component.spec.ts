import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateTodoNewComponent } from './create-todo-new.component';

describe('CreateTodoNewComponent', () => {
  let component: CreateTodoNewComponent;
  let fixture: ComponentFixture<CreateTodoNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateTodoNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateTodoNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
