import { NgClass, NgTemplateOutlet } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-booking',
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.scss'],
  standalone: true,
  imports: [RouterOutlet, NgClass, NgTemplateOutlet, SvgIconComponent],
})
export class BookingComponent {
  public imageAssets = environment.assetsImagesBaseUrl;
}
