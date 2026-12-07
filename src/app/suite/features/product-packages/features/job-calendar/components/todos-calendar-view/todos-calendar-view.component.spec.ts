import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TodosCalendarViewComponent } from './todos-calendar-view.component';

describe('TodosCalendarViewComponent', () => {
  let component: TodosCalendarViewComponent;
  let fixture: ComponentFixture<TodosCalendarViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TodosCalendarViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TodosCalendarViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
