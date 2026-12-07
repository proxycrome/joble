import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import * as ContactStore from '@store/contact.store';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import {
  Contact,
  CreateContactRequest,
  UpdateContactRequest,
} from 'src/app/suite/features/shared/models/contact';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';

@Component({
  selector: 'app-create-contact',
  templateUrl: './create-contact.component.html',
  styleUrls: ['./create-contact.component.scss'],
})
export class CreateContactComponent implements OnInit, OnDestroy {
  @Input() contact?: Contact;
  @Output() goBack = new EventEmitter<void>();
  public contactForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl('', [Validators.required]),
    industry: new FormControl('', [Validators.required]),
  });
  public processing = false;
  public currentUser?: UserModel | null;
  public unsubscriber = new Subject<void>();

  constructor(
    private readonly actions$: Actions,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {}

  ngOnInit(): void {
    if (this.contact) {
      this.contactForm.patchValue({
        name: this.contact.Name,
        email: this.contact.Email,
        industry: this.contact.Industry,
        phone: this.contact.PhoneNumber,
      });
    }
    this.store
      .select(selectCurrentUser)
      .subscribe((user) => (this.currentUser = user));

    this.store.select(ContactStore.selectContactError).subscribe((error) => {
      if (error) {
        this.toast.error(error);
        this.store.dispatch(ContactStore.clearContactError());
      }
    });

    this.actions$
      .pipe(
        ofType(ContactStore.createContact, ContactStore.updateContact),
        takeUntil(this.unsubscriber)
      )
      .subscribe(() => {
        this.processing = true;
      });

    this.actions$
      .pipe(
        ofType(
          ContactStore.createContactFailure,
          ContactStore.updateContactFailure
        ),
        takeUntil(this.unsubscriber)
      )
      .subscribe(() => {
        this.processing = false;
      });

    this.actions$
      .pipe(
        ofType(ContactStore.createContactSuccess),
        takeUntil(this.unsubscriber)
      )
      .subscribe(() => {
        this.contactForm.reset();
        this.processing = false;
        this.toast.success('Contact added');
        this.goBack.emit();
      });

    this.actions$
      .pipe(
        ofType(ContactStore.updateContactSuccess),
        takeUntil(this.unsubscriber)
      )
      .subscribe(() => {
        this.toast.success('Contact saved');
        this.goBack.emit();
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get fc() {
    return this.contactForm.controls;
  }

  onGoBack() {
    this.goBack.emit();
  }

  save() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const formData = this.contactForm.value;
    const request: CreateContactRequest = {
      Email: formData.email!,
      Industry: formData.industry!,
      Name: formData.name!,
      PhoneNumber: formData.phone!,
      UserId: this.currentUser?.Id!,
    };

    if (this.contact) {
      this.updateContact({ ...request, Id: this.contact.Id });
      return;
    }

    this.createContact(request);
  }

  createContact(request: CreateContactRequest) {
    this.store.dispatch(ContactStore.createContact({ request }));
  }

  updateContact(request: UpdateContactRequest) {
    this.store.dispatch(ContactStore.updateContact({ request }));
  }
}
