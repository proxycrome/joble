import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TodoDashboardTwoPageComponent } from './todo-dashboard-two-page.component';

describe('TodoDashboardTwoPageComponent', () => {
  let component: TodoDashboardTwoPageComponent;
  let fixture: ComponentFixture<TodoDashboardTwoPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TodoDashboardTwoPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TodoDashboardTwoPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
