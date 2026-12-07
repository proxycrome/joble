import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { Util } from 'src/app/suite/features/shared/constants/country-list';
import { LANGUAGES } from 'src/app/suite/features/shared/constants/languages';
import { RAW_TIME_ZONES } from 'src/app/suite/features/shared/constants/raw-timezones.constant';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { selectCurrentUserProfile } from '@store/auth.store';

@Component({
  selector: 'app-localization',
  templateUrl: './localization.component.html',
  styleUrls: ['./localization.component.scss']
})
export class LocalizationComponent {

  localizationForm: FormGroup;
  timezones = RAW_TIME_ZONES;
  languages = LANGUAGES;
  days: string[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  dateFormat: string[] = ['mm/dd/yyyy', 'dd/mm/yyyy', 'yyyy/dd/mm', 'yyyy/mm/dd'];
  times: string[] = ['12 Hour', '24 Hour'];
  currencies = Util.currencies;
  localizationLoading: boolean = false;
  userId: string = '';

  constructor(
    private fb: FormBuilder,
    private user$: UserService,
    private toast$: ToastrService,
    private store: Store
  ) {
    this.localizationForm = this.fb.group({
      timezone: ['', Validators.required],
      language: ['', Validators.required],
      calendar: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      currency: ['', Validators.required],
      format: ['', Validators.required],
    })

    this.store.select(selectCurrentUserProfile).subscribe(user => {
      this.userId = user?.UserId || ''
    })
  }

  ngOnInit(): void {
    this.getLocalizationData()
  }

  getLocalizationData() {
    this.user$.getLocalization(this.userId).subscribe({
      next: res => {
        let data = res.Data
        let lang = this.languages.find(e => e.name == data.LanguagePreference)
        this.localizationForm.get('timezone')?.setValue(data.TimeZone)
        this.localizationForm.get('language')?.setValue(lang)
        this.localizationForm.get('week_start')?.setValue(data.CalenderWeekStartsOn)
        this.localizationForm.get('date')?.setValue(data.DateFormat)
        this.localizationForm.get('time')?.setValue(data.TimeFormat)
        this.localizationForm.get('currency')?.setValue(data.Currency)
        this.localizationForm.get('amount')?.setValue(data.AmountFormat)
      }
    })
  }

  filterLocal(key: string) {
    let orginalLocal = RAW_TIME_ZONES
    let newTimezones: any = []

    if (key) {
      orginalLocal.filter(t => {
        if (t.countryName.toLowerCase().includes(key.toLowerCase()) || t.rawFormat.toLowerCase().includes(key.toLowerCase())) {
          newTimezones.push(t)
        }
      })
      this.timezones = newTimezones
    } else this.timezones = orginalLocal
  }

  filterCurrency(key: string) {
    let orginalLocal = Util.currencies;
    let newCurrency: any = []

    if (key) {
      orginalLocal.filter(t => {
        if (t.name.toLowerCase().includes(key.toLowerCase()) || t.code.toLowerCase().includes(key.toLowerCase())) {
          newCurrency.push(t)
        }
      })
      this.currencies = newCurrency
    } else this.currencies = orginalLocal
  }

  updateLocalization() {
    this.localizationLoading = true
    let load = {
      TimeZone: this.localizationForm.get('timezone')?.value,
      LanguagePreference: this.localizationForm.get('language')?.value.name,
      CalenderWeekStartsOn: this.localizationForm.get('calendar')?.value,
      DateFormat: this.localizationForm.get('date')?.value,
      TimeFormat: this.localizationForm.get('time')?.value,
      Currency: this.localizationForm.get('currency')?.value,
      AmountFormat: this.localizationForm.get('format')?.value,
      UserId: this.userId
    }

    this.user$.addUpdateLocalization(load).subscribe({
      next: res => {
        this.toast$.success(res.ResponseMessage || 'Success Updating Localization', 'Success')
        // this.changeLanguage(this.localizationForm.get('language')?.value)
        this.localizationLoading = false
      }, error: err => {
        this.toast$.error(err.error.ResponseMessage || 'Error Updating Localization', 'Error')
        this.localizationLoading = false
      }
    })
  }
}
