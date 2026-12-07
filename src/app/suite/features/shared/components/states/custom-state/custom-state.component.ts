import { Component, Input } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-custom-state',
  templateUrl: './custom-state.component.html',
  styleUrls: ['./custom-state.component.scss'],
  standalone: true,
  imports: [],
})
export class CustomStateComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Input() topic: string = '';
  @Input() details: string = '';
}
