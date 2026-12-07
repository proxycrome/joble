import { Component, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SliderModule } from 'src/app/suite/features/shared/components/slider/slider.module';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-favorite-contact-feed',
  standalone: true,
  imports: [CommonModule, SliderModule],
  templateUrl: './favorite-contact-feed.component.html',
  styleUrls: ['./favorite-contact-feed.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class FavoriteContactFeedComponent {
  public imageAssets = environment.assetsImagesBaseUrl;
}
