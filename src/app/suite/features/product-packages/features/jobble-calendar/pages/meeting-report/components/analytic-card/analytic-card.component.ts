import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AvatarModule } from '../../../../../../../shared/components/avatar/avatar.module';
import { SafePipe } from 'src/app/suite/features/shared/pipes/safe.pipe';

@Component({
  selector: 'app-analytic-card',
  standalone: true,
  imports: [CommonModule, MatProgressBarModule, AvatarModule, SafePipe],
  templateUrl: './analytic-card.component.html',
  styleUrls: ['./analytic-card.component.scss'],
})
export class AnalyticCardComponent {
  @Input() percent = 0;
  @Input() percentSubText!: string;
  @Input() title!: string;
  @Input() subtitle!: string;
  @Input() computed = false;
}
