import { debounceTime, startWith, take } from 'rxjs/operators';
import { ScheduleService } from './../../../../../shared/services/schedule.service';
import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as ScheduleActions from '@store/schedule.store';
import * as UserActions from '@store/user.store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { map, Observable, Subject, switchMap, takeUntil } from 'rxjs';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import { environment } from 'src/environments/environments';
import { SuccessfulScheduleCreationComponent } from '../../components/modal/successful-schedule-creation/successful-schedule-creation.component';
import { HttpErrorResponse } from '@angular/common/http';
import { sheduleModal } from 'src/app/suite/features/shared/models/project/schedule.model';

interface IScheduleTime {
  startTime: Date;
  endTime: Date;
  reason: string;
  teamMatesCanSee: boolean;
  isPublic: boolean;
  hasException: boolean;
}

@Component({
  selector: 'app-create-schedule',
  templateUrl: './create-schedule.component.html',
  styleUrls: ['./create-schedule.component.scss'],
})
export class CreateScheduleComponent implements OnInit {
  private userId!: string;
  private readonly initialScheduleLength = 1;
  readonly maxScheduleLength = 7;
  private unsubscribe$: Subject<void> = new Subject();

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  readonly startDate: Date = moment(new Date()).toDate();
  readonly endDate: Date = moment(new Date()).add(30, 'm').toDate();
  tenants$!: Observable<any>;

  readonly daysOptions = [
    { key: 'monday', value: 'Monday' },
    { key: 'tuesday', value: 'Tuesday' },
    { key: 'wednesday', value: 'Wednesday' },
    { key: 'thursday', value: 'Thursday' },
    { key: 'friday', value: 'Friday' },
    { key: 'saturday', value: 'Saturday' },
    { key: 'sunday', value: 'Sunday' },
  ];

  scheduleForms: any = [
    { day: '', available: false, startTime: this.startDate, endTime: this.endDate, time: '', meetings: false, tasks: false, sprints: false, teammates: false, public: false }
  ]

  timeZoneList = TIME_ZONES
  timeZoneListFilter = TIME_ZONES

  readonly timeZones = TIME_ZONES.map(({ id: key, name, value }) => ({
    key,
    value: `${name} (GMT ${value})`,
  }));

  form = this.formBuilder.group({
    name: ['', [Validators.required]],
    schedules: this.formBuilder.array([]),
  });
  type: string = 'work';
  error: boolean = false;
  saveLoading: boolean = false;

  get scheduleFormArray() {
    return this.form.get('schedules') as FormArray;
  }

  availibleDays$ = this.scheduleFormArray.valueChanges.pipe(
    startWith([]),
    debounceTime(200),
    map((data) => {
      const selectedDays = new Set(data.map((rec: { day: any }) => rec.day));
      return this.daysOptions.filter((day) => !selectedDays.has(day.value));
    })
  );

  constructor(
    private location: Location,
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private router: Router,
    private dialog: MatDialog,
    private store: Store,
    private actions$: Actions,
    private activatedRoute: ActivatedRoute,
    private scheduleService: ScheduleService
  ) {
    this.initTenantUsers();
    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );

    this.activatedRoute.queryParams.subscribe((el) =>{
      if(el){
        this.type = el['type'] || 'work'
      }
    })
  }

  ngOnInit(): void {
    Array(this.initialScheduleLength)
      .fill(0)
      .forEach(() => this.addScheduleFormGroup());
  }

  goBack() {
    this.location.back();
  }

  addScheduleFormGroup() {
    if (this.scheduleFormArray) {
      this.scheduleFormArray.push(this.buildScheduleFormGroup());
    }
  }

  removeScheduleFormGroup(index: number) {
    if (this.scheduleFormArray && index) {
      this.scheduleFormArray.removeAt(index);
    }
  }

  checkTime(form: any, id: number){
    let error;
    form.timeError = ''
    this.error = false

    let start = new Date(form.startTime).valueOf()
    let end = new Date(form.endTime).valueOf()
    
    if(start > end){
      error = 'End Time can not be before Start Time'
      form.timeError = error
      this.error = true
      return
    }

    this.scheduleForms.map((el: any, index: number) =>{
      if(el.day == form.day && index != id){
        let s = new Date(el.startTime).valueOf()
        let e = new Date(el.endTime).valueOf()

        if(s >= start && s <= end){
          form.timeError = 'Time has been choosen by another schedule'
          this.error = true
        }else if(e >= start && e <= end){
          form.timeError = 'Time has been choosen by another schedule'
          this.error = true
        }
      }
    })
  }

  updateFormValue(
    formGroup: FormGroup,
    field: string,
    value: string | number | boolean
  ) {
     console.log(
      'updateFormValue',
      formGroup?.get(field)?.value,
      value,
      formGroup?.get(field)?.value != value
    );
    if (formGroup?.get(field) && formGroup?.get(field)?.value != value) {
      formGroup?.get(field)?.markAsDirty();
      formGroup?.get(field)?.setValue(value);
    }
  }

  addTimeSchedule(formGroup: FormGroup) {
    const formArray = this.getFormGroupTimesFormArray(formGroup);
    if (formArray) {
      formArray.push(this.buildTimeScheduleFormGroup(formGroup));
    }
  }

  removeTimeSchedule(formArray: FormArray, index: number) {
    if (formArray && index) {
      formArray.removeAt(index);
    }
  }

  updateFormGroupExceptionState(
    formGroup: FormGroup,
    field: string,
    value: string | number | boolean
  ) {
    if (value === true) {
      formGroup?.get(field)?.setValue(value);
    } else {
      formGroup.patchValue({
        teamMatesCanSee: false,
        isPublic: false,
        hasException: false,
        reason: '',
      });
    }
  }

  submitForm() {
    if (this.scheduleForms.find((a: any) => a.day == '')) {
       console.log('break 1', this.scheduleForms);
      this.toastr.info('Please select a DAY');
      return
    } else if (this.scheduleForms.find((a: any) => a.startTime == '')) {
       console.log('break 2', this.scheduleForms);
      this.toastr.info('Please fill in the FROM fields');
      return
    } else if (this.scheduleForms.find((a: any) => a.endTime == '')) {
       console.log('break 3', this.scheduleForms);
      this.toastr.info('Please fill in the TO fields');
      return
    }else if (this.scheduleForms.find((a: any) => a.time == '')) {
       console.log('break 4', this.scheduleForms);
      this.toastr.info('Please fill in the TIMEZONE fields');
      return
    }

    this.scheduleForms.map((el: any, id: number) => this.checkTime(el, id))
    if(this.error){
      this.toastr.error('Time setup error');
      return
    }

    this.saveLoading = true

    let finalPayload: sheduleModal[] = []

    this.scheduleForms.forEach((el: any) => {
      let payload: sheduleModal = {
        Id: '',
        Day: el.day,
        ScheduleName: this.type == 'work' ? 'Work' : 'Emergency',
        Available: this.type != 'work' ? true : el.available,
        ScheduleIsPublic: this.type == 'work' ? true : el.public,
        TeamMatesCanSee: this.type == 'work' ? true : el.teammates,
        StartTime: el.startTime,
        EndTime: el.endTime,
        AvailableForMeetingsEmergencyHours: this.type == 'work' ? true : el.meetings,
        AvailableForSprintsEmergencyHours: this.type == 'work' ? true : el.sprints,
        AvailableForTasksEmergencyHours: this.type == 'work' ? true : el.tasks,
        TimeZone: el.time.name,
        UserId: this.userId
      }

      finalPayload.push(payload)
    })

    this.scheduleService.addSchedule(finalPayload).subscribe({
      next: () => this.showSuccessModal(),
      error: (err: HttpErrorResponse) => {
        this.saveLoading = false
        const errorMessage =
          err?.error?.ResponseMessage ||
          'An error occurred. Kindly try again later';
        this.toastr.error(errorMessage, 'Oops!');
      },
    });
  }


  // submitForm() {
  //   if (!this.form.value.name) {
  //     this.toastr.info('Kindly fill the schedule name');
  //     return;
  //   }
  //   if (this.form.invalid) {
  //     this.toastr.info('Kindly fill the form fields appropriately');
  //     return;
  //   }

  //   const payload = this.buildFormValuePayload();

  //   this.scheduleService.addSchedule(payload).subscribe({
  //     next: () => this.showSuccessModal(),
  //     error: (err: HttpErrorResponse) => {
  //       const errorMessage =
  //         err?.error?.ResponseMessage ||
  //         'An error occurred. Kindly try again later';
  //       this.toastr.error(errorMessage, 'Oops!');
  //     },
  //   });
  // }

  private showSuccessModal() {
    this.saveLoading = false
    this.dialog
      .open(SuccessfulScheduleCreationComponent, {
        panelClass: 'successful-schedule-creation-modal',
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.store.dispatch(ScheduleActions.fetchSchedules({compId: this.userId}))
          this.router.navigate(['/suite/pkg/calendar/schedule'])
        }
      });
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
  }

  private getFormGroupTimesFormArray(formGroup: FormGroup<any>) {
    return formGroup.get('times') as FormArray;
  }

  private buildScheduleFormGroup() {
    const newFormGroup = this.formBuilder.group({
      day: ['', [Validators.required]],
      isAvailable: [true, [Validators.required]],
      timeZone: [this.timeZones[0], [Validators.required]],
      times: this.formBuilder.array([this.buildTimeScheduleFormGroup()]),
    });
    return newFormGroup;
  }

  private buildTimeScheduleFormGroup(formGroup?: FormGroup) {
    const formStartTime = formGroup
      ? this.getLatestStartTimeInSchedule(formGroup)
      : this.startDate;
    const formEndTime = moment(new Date(formStartTime)).add(30, 'm').toDate();
    const newFormGroup = this.formBuilder.group(
      {
        startTime: [
          formStartTime,
          [Validators.required, this.noStartTimeRepeatValidator.bind(this)],
        ],
        endTime: [
          formEndTime,
          [Validators.required, this.noEndTimeRepeatValidator.bind(this)],
        ],
        reason: [''],
        teamMatesCanSee: [false, [Validators.required]],
        isPublic: [false, [Validators.required]],
        hasException: [false],
      },
      {
        validators: [
          this.startEndDateValidator,
          this.startEndDateDurationValidator,
        ],
      }
    );
    return newFormGroup;
  }

  private getLatestStartTimeInSchedule(formGroup: FormGroup) {
    const timesFormArray = formGroup.get('times') as FormArray;
    if (timesFormArray && timesFormArray.length) {
      const endTimes = timesFormArray
        .getRawValue()
        .map((rec) => rec.endTime)
        .filter((rec) => !!rec)
        .map((rec: Date) => rec.getTime());
      if (endTimes.length) {
        return new Date(Math.max(...endTimes));
      }
    }

    return this.startDate;
  }

  private buildFormValuePayload() {
    const formValues = this.form.value.schedules || [];
    const payload: unknown[] = [];
    formValues.forEach((rec: any) => {
      rec?.times?.forEach((element: any) => {
        payload.push({
          Day: rec.day,
          ScheduleName: this.form.value.name,
          Available: !element.hasException,
          ScheduleIsPublic: element.isPublic,
          TeamMatesCanSee: element.teamMatesCanSee,
          StartTime: element.startTime,
          EndTime: element.endTime,
          TimeZone: rec.timeZone,
          ExceptionReason: element.reason,
          UserId: this.userId,
        });
      });
    });

    return payload;
  }

  private startEndDateValidator(control: FormControl): ValidationErrors | null {
    if (
      control &&
      control?.get('startTime')?.value &&
      control?.get('endTime')?.value
    ) {
      const startTimeControlValue = control?.get('startTime')?.value;
      const endTimeControlValue = control?.get('endTime')?.value;
      if (endTimeControlValue && startTimeControlValue) {
        const startTime = moment(startTimeControlValue).toDate().getTime();
        const endTime = moment(endTimeControlValue).toDate().getTime();

        return startTime < endTime ? null : { durationInvalid: true };
      }
    }
    return null;
  }

  private startEndDateDurationValidator(
    control: FormControl
  ): ValidationErrors | null {
    if (
      control &&
      control?.get('startTime')?.value &&
      control?.get('endTime')?.value &&
      control?.parent?.value
    ) {
      const startTime: Date = control?.get('startTime')?.value;
      const endTime: Date = control?.get('endTime')?.value;
      const formGroupValues =
        (control?.parent?.getRawValue() as IScheduleTime[])?.sort(
          (a, b) => a?.startTime?.getTime() - b?.startTime?.getTime()
        ) || [];

      if (endTime && startTime && formGroupValues.length) {
        const endDatesBeforeStartDate = formGroupValues
          .filter(
            (rec) =>
              rec.startTime.getTime() <= startTime.getTime() &&
              endTime.getTime() != rec.endTime.getTime()
          )
          .map((rec) => rec.endTime);

        if (
          endDatesBeforeStartDate.some(
            (rec) => startTime.getTime() < rec.getTime()
          )
        ) {
          return { startTimeBeforePreviousEnd: true };
        }

        /**
         * @Implementation Assumptions
         * We have a validator that ensures that endTimes are not repeated
         * We have a validator that ensures that startTimes are not repeated
         * We have a validator that ensures that endTime are not before startTime
         * if the aboves are true, then each endTime only needs to be compared with succeeding startTimes
         */

        const endTimeIndex = formGroupValues.findIndex(
          (rec) => rec.endTime.getTime() === endTime.getTime()
        );
        if (endTimeIndex > -1 && endTimeIndex < formGroupValues.length - 1) {
          if (
            formGroupValues
              .slice(endTimeIndex + 1)
              .some((rec) => endTime.getTime() > rec.startTime.getTime())
          ) {
            return { endTimeAffectSucceedingStartTime: true };
          }
        }
      }
    }
    return null;
  }

  private noStartTimeRepeatValidator(
    control: AbstractControl
  ): ValidationErrors | null {
    if (control && control.value && control.parent && control.dirty) {
      const valueArray = control.parent.parent?.value;
      return this.uniqueFormFieldValue(
        control,
        valueArray,
        'startTime',
        'date'
      );
    }
    return null;
  }

  private noEndTimeRepeatValidator(
    control: AbstractControl
  ): ValidationErrors | null {
    if (control && control.value && control.parent && control.dirty) {
      const valueArray = control.parent.parent?.value;
      return this.uniqueFormFieldValue(control, valueArray, 'endTime', 'date');
    }
    return null;
  }

  addSchedule() {
    this.scheduleForms.push(
    { day: '', available: false, startTime: this.startDate, endTime: this.endDate, time: '', meetings: false, tasks: false, sprints: false, teammates: false, public: false}
    )
  }

  private uniqueFormFieldValue(
    control: AbstractControl,
    formArray: any[],
    fieldName = 'name',
    dataType: 'string' | 'number' | 'date' = 'string'
  ): ValidationErrors | null {
    if (formArray && formArray.length && control) {
      const listOfValues = formArray.filter((value) => {
        if (value && value[fieldName] && value[fieldName] !== null) {
          if (dataType === 'string') {
            if (
              (value[fieldName] as string).toLowerCase() ===
              (control.value as string).toLowerCase()
            ) {
              return value[fieldName];
            }
          } else if (dataType === 'date') {
            if (
              (value[fieldName] as Date).getTime() ===
              (control.value as Date).getTime()
            ) {
              return value[fieldName];
            }
          } else if (dataType === 'number') {
            if (Number(value[fieldName]) === Number(control.value)) {
              return value[fieldName];
            }
          } else if (value[fieldName] === control.value) {
            return value[fieldName];
          }
        }
      });
      const result: any = {};
      result[`${fieldName}NotUnique`] = true;

      return listOfValues.length ? { ...result } : null;
    }
    return null;
  }

  onKey(value: any) {
    this.timeZoneList = this.search(value);
  }

  search(value: any) {
    let filter = value.toLowerCase();
    return this.timeZoneListFilter.filter((option: any) => option.name.toLowerCase().includes(filter));
  }
}
