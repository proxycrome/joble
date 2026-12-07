import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PreloadService } from '../../../services/preload.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'form-address-autocomplete',
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  templateUrl: './form-address-autocomplete.component.html',
  styleUrls: ['./form-address-autocomplete.component.scss'],
})
export class FormAddressAutocompleteComponent implements OnInit {
  @Input() public addressControl = new FormControl('');
  @Input() addressType: 'establishment' | 'address' | 'geocode' = 'address';
  @Input() placeholder = 'Enter Location';
  @Input() value?: string | null;
  @Output() addressChange = new EventEmitter<string>();
  @ViewChild('addressText') addressText: any;

  constructor(private readonly preloadService: PreloadService) {}

  ngOnInit(): void {
    this.addressControl.patchValue(this.value ?? '');
    this.addressControl.valueChanges.subscribe((value) => {
      this.addressChange.emit(value ?? '');
    });

    this.preloadService
      .loader({
        src: environment.GOOGLE_MAP_PLACES_API,
        isAppend: true,
        tag: 'script',
      })
      .then(() => this.getPlaceAutocomplete());
  }

  private getPlaceAutocomplete() {
    // @ts-ignore
    const autocomplete = new google.maps.places.Autocomplete(
      this.addressText.nativeElement,
      {
        types: [this.addressType],
      }
    );

    // @ts-ignore
    google.maps.event.addListener(autocomplete, 'place_changed', () => {
      const place = autocomplete.getPlace();
      this.invokeEvent(place);
    });
  }

  // @ts-ignore
  invokeEvent(place: google.maps.places.PlaceResult) {
    this.addressControl.patchValue(place.formatted_address ?? '');
  }
}
