import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TodoTableFilterComponent } from './todo-table-filter.component';

describe('TodoTableFilterComponent', () => {
  let component: TodoTableFilterComponent;
  let fixture: ComponentFixture<TodoTableFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TodoTableFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TodoTableFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
