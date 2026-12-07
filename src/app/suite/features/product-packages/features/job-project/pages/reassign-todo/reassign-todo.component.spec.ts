import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReassignTodoComponent } from './reassign-todo.component';

describe('ReassignTodoComponent', () => {
  let component: ReassignTodoComponent;
  let fixture: ComponentFixture<ReassignTodoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReassignTodoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReassignTodoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
