import { Component, Input } from '@angular/core';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-todo-event',
  templateUrl: './todo-event.component.html',
  styleUrls: ['./todo-event.component.scss'],
})
export class TodoEventComponent {
  @Input() todo!: TodoModel;
  priorities = ['Low', 'Medium', 'High'];
  iconBaseUrl = environment.assetsIconsBaseUrl;

  constructor(private todoService: TodoService) {}

  get priority() {
    return this.priorities[this.todo.Priority] ?? '';
  }

  openTodoDetails() {
    this.todoService.setTodoId(this.todo.Id);
    this.todoService.updateTodoDetailList({
      selectedId: this.todo.Id,
      list: [this.todo],
      meta: this.todo,
    });
    this.todoService.updateTodoDetailCtrl(true);
  }
}
