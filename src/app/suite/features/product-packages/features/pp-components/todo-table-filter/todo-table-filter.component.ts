import { Component } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'todo-table-filter',
  templateUrl: './todo-table-filter.component.html',
  styleUrls: ['./todo-table-filter.component.scss']
})
export class TodoTableFilterComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  startingDate: any = null;
  overDate: any = null;

}
