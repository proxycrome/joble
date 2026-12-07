import { Component, Input } from '@angular/core';
import { environment } from 'src/environments/environments';
import { ChatBotActionTodo } from '../../../../models/chat/chat-bot';
import { Router } from '@angular/router';
import { UiStateService } from '../../../../services/ui-state.service';
import { RightSidebarMenu } from '../../../../models/menu/menu.interface';
import { RightMenu } from '../../../../models/menu/menu.model';

@Component({
  selector: 'app-bot-todo-card',
  templateUrl: './bot-todo-card.component.html',
  styleUrls: ['./bot-todo-card.component.scss'],
})
export class BotTodoCardComponent {
  @Input() todo!: ChatBotActionTodo;
  iconAssets = environment.assetsIconsBaseUrl;

  constructor(private router: Router, private uiService: UiStateService) {}

  onViewCalendar() {
    const RIGHTMENU = new RightMenu();
    const date = this.todo.due_date ? new Date(this.todo.due_date) : new Date();
    this.uiService.setActiveMenu(RIGHTMENU.menuList[1]);
    this.uiService.setCalendarActiveDate(date);
  }
}
