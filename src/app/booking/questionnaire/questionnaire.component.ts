import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { bookExternalMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';
import { COMMA, ENTER, SPACE } from '@angular/cdk/keycodes';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/g;

@Component({
  selector: 'app-questionnaire',
  templateUrl: './questionnaire.component.html',
  styleUrls: ['./questionnaire.component.scss'],
})
export class QuestionnaireComponent {
  private unsubscribe$: Subject<void> = new Subject();
  iconBaseUrl = environment.assetsIconsBaseUrl;
  readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;
  readonly MAX_GUEST_EMAILS = 3;

  @Output() next: EventEmitter<any> = new EventEmitter<any>();
  @Output() back: EventEmitter<any> = new EventEmitter<any>();
  @Input() data: any;
  @Input() date: any;
  @Input() time: any;
  @Input() timezone: any;

  questionForm!: FormGroup;
  saveLoading: boolean = false;
  questions: any;
  guests: string[] = [];
  erroremail: string = '';
  customForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private meeting$: MeetingService,
    private toastr$: ToastrService
  ) {}

  ngOnInit(): void {
    this.questions = this.data.ExternalMeetingQuestion;

    this.questionForm = this.fb.group({
      name: [
        '',
        this.questions.AskFullName && this.questions.FullNameRequired
          ? Validators.required
          : null,
      ],
      email: [
        '',
        this.questions.AskEmail && this.questions.EmailRequired
          ? [Validators.required, Validators.email]
          : null,
      ],
      location: [
        '',
        this.questions.AskLocation && this.questions.LocationRequired
          ? Validators.required
          : null,
      ],
      information: [
        '',
        this.questions.AdditionalInfoRequired ? Validators.required : null,
      ],
    });

    this.questionForm.valueChanges.subscribe((form) => {
      console.log(form);
    });

    if (this.data?.CustomQuestion) {
      this.customForm = this.fb.group({
        questions: this.fb.array(
          this.data.CustomQuestion.map((question: any) =>
            this.fb.group({
              CustomQuestionId: '',
              Question: '',
              Answer: '',
            })
          )
        ),
      });
    }
  }

  goBack() {
    this.back.emit();
  }

  onSubmit() {
    console.log(this.customForm.value);

    if (this.questionForm.invalid) {
      this.toastr$.error('Invalid form details..', 'Error');
      return;
    }

    let guests: any = [];
    if (this.questions.AddGuests) {
      guests = this.guests;
    }

    let tm = this.time.split(':');
    let mm = parseInt(tm[1].split(' ')[0]);
    let hr =
      tm[1].split(' ')[1] == 'PM' ? parseInt(tm[0]) + 12 : parseInt(tm[0]);
    let date = moment(this.date).hour(hr).minute(mm).toDate();

    let CustomQuestionAnwsersDto: any = [];
    if (this.data?.CustomQuestion) {
      CustomQuestionAnwsersDto = this.customForm?.value?.questions || [];
    }

    let payload: bookExternalMeeting = {
      DurationInMinutes: this.data.MeetingDuration,
      TimeZone: this.timezone.name,
      SelectedDateAndTime: moment(date + 'Z').toISOString(),
      FullName: this.questionForm.get('name')?.value,
      Email: this.questionForm.get('email')?.value,
      Location: this.questionForm.get('location')?.value || this.data.Location,
      GuestEmails: guests,
      // CustomQuestionAnwsers: '',
      AdditionalInfo: this.questionForm.get('information')?.value,
      ExternalMeetingId: this.data.Id,
      ReasonForCancelling: '',
      ReasonForReSchedulling: '',
      CustomQuestionAnwsersDto,
    };

    this.saveLoading = true;
    this.meeting$
      .bookExternalMeeting(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.saveLoading = false;
          if (res['ResponseCode'] == '200') {
            this.next.emit(guests);
            this.toastr$.success(res.ResponseMessage, 'Success');
          } else {
            this.toastr$.error(res['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          this.saveLoading = false;
          this.toastr$.error(err.error.ResponseMessage || err.error, 'Error');
        },
      });
  }

  get checkOptionControls() {
    const controls = (<FormArray>this.customForm.get('question')).controls;
    console.log(controls);

    return controls;
  }

  add(event: MatChipInputEvent) {
    const value = (event?.value || '').trim();

    if (value.match(EMAIL_PATTERN)) {
      if (!this.guests.some((item: any) => item === value)) {
        if (this.guests.length < this.MAX_GUEST_EMAILS) {
          this.guests.push(value);
        }
      } else {
        this.erroremail = 'Email Already exist 143';
      }
    } else {
      this.erroremail = 'Not a valid Email';
    }

    setTimeout(() => {
      this.erroremail = '';
    }, 2000);
    // Clear the input value
    event?.chipInput!.clear();
  }

  remove(fruit: any) {
    const index = this.guests.indexOf(fruit);
    if (index >= 0) {
      this.guests.splice(index, 1);
    }
  }

  edit(email: any, event: MatChipEditedEvent) {
    const value = event.value.trim();
    // Remove fruit if it no longer has a name
    if (!value) {
      this.remove(email);
      return;
    }

    // Edit existing fruit
    const index = this.guests.indexOf(email);
    if (index >= 0) {
      this.guests[index] = value;
    }
  }

  checkEmail() {
    let em = this.questionForm.get('email')?.value;

    if (em) {
      var mailformat =
        /^[a-zA-Z0-9.!#$%&’*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

      if (em.trim().match(mailformat)) {
        if (!em.toString().split('@')[1].includes('.')) {
          this.questionForm.get('email')?.setErrors({ email: true });
        }
      }
    }
  }

  // createFormGroup(question: any): FormGroup {

  //   switch (question.QuestionType) {
  //     case 1:
  //       return this.fb.group({
  //         id: [question.Id],
  //         type: [question.QuestionType],
  //         question: [question.Question],
  //         options: this.fb.array(
  //           JSON.parse(question.Options || '[]').map(() =>
  //             this.fb.control(false)
  //           )
  //         ),
  //         answer: [[]],
  //       });
  //     case 0:
  //       return this.fb.group({
  //         id: [question.Id],
  //         type: [question.QuestionType],
  //         question: [question.Question],
  //         options: [JSON.parse(question.Options || '[]')],
  //         answer: [''],
  //       });
  //     case 4:
  //       return this.fb.group({
  //         id: [question.Id],
  //         type: [question.QuestionType],
  //         question: [question.Question],
  //         answer: [''],
  //       });
  //     default:
  //       return this.fb.group({});
  //   }
  // }

  get questionsFormArray() {
    return this.customForm.get('questions') as FormArray<FormGroup>;
  }

  get isMaxGuestEmail() {
    return this.guests.length === this.MAX_GUEST_EMAILS;
  }

  // updateFormValue(field: string, value: string | number | boolean) {
  //   this.questionForm.get(field)?.setValue(value);
  // }

  // updateCustomFormValue(field: string, value: string | number | boolean) {
  //   this.questions.get(field)?.setValue(value);
  // }
}
