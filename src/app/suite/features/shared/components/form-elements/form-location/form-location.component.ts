import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
  ViewChild,
  type OnInit,
} from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { startWith, map, Observable } from 'rxjs';
import { PreloadService } from '../../../services/preload.service';
import { environment } from 'src/environments/environments';

enum LocationTypes {
  Online = 'online',
  InPerson = 'inperson',
}

@Component({
  selector: 'app-form-location',
  templateUrl: './form-location.component.html',
  styleUrls: ['./form-location.component.scss'],
})
export class FormLocationComponent implements OnInit {
  @Output() fieldValue = new EventEmitter();
  @Input() options: any = ['Joble Confrencing', 'Others'];
  @Input() initial: any = 'Online';
  @Input() addressType: 'establishment' | 'address' | 'geocode' = 'geocode';
  @ViewChild('addressText') addressText: any;

  loc = new FormControl('', Validators.required);
  online: boolean = true;
  inperson: boolean = false;
  LocationTypes = LocationTypes;

  constructor(private readonly preloadService: PreloadService) {}

  ngOnInit(): void {
    this.loc.setValue(this.initial);
    this.filteredOptions = this.loc.valueChanges.pipe(
      startWith(''),
      map((value) => this._filter(value || ''))
    );

    this.preloadService
      .loader({
        src: environment.GOOGLE_MAP_PLACES_API,
        isAppend: true,
        tag: 'script',
      })
      .then(() => this.getPlaceAutocomplete());
  }

  ngOnChanges(simpleChanges: SimpleChanges): void {
    if (simpleChanges['initial'].currentValue) {
      this.initial = simpleChanges['initial'].currentValue;
      if (this.initial != 'Online') this.selectLocation(LocationTypes.InPerson);
      this.loc.setValue(this.initial);
    }
  }

  filteredOptions!: Observable<any[]>;

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.options.filter((option: any) =>
      option.toLowerCase().includes(filterValue)
    );
  }

  selectLocation(type: LocationTypes) {
    this.online = type === LocationTypes.Online;
    this.inperson = type === LocationTypes.InPerson;

    if (type == 'online') {
      this.loc.setValue('Online');
      this.exportValue();
    } else {
      this.loc.setValue('');
    }
  }

  exportValue() {
    this.fieldValue.emit(this.loc.value);
  }

  private getPlaceAutocomplete() {
    // @ts-ignore
    const autocomplete = new google.maps.places.Autocomplete(
      this.addressText.nativeElement,
      {
        // componentRestrictions: { country: 'US' },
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
    this.fieldValue.emit(place.formatted_address);
  }
}
