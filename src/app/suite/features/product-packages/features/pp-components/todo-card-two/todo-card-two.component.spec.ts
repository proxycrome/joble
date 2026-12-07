import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TodoCardTwoComponent } from './todo-card-two.component';

describe('TodoCardTwoComponent', () => {
  let component: TodoCardTwoComponent;
  let fixture: ComponentFixture<TodoCardTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TodoCardTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TodoCardTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
