import {
  AfterContentInit,
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnInit,
  Signal,
  ViewChild,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import {
  CreateCampaignRequest,
  CreateContactGroupRequest,
} from 'src/app/suite/features/shared/models/contact';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { PhoneBookService } from 'src/app/suite/features/shared/services/phone-book.service';
import accept from 'attr-accept';
import { FileUtil } from 'src/app/utils/file.util';
import { FileDto } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { addOrUpdateContactGroup } from '@store/contact-group.store/contact-group.actions';
import { AiVoice } from 'src/app/suite/features/shared/models/ai-agent';

@Component({
  selector: 'app-campaign-form',
  templateUrl: './campaign-form.component.html',
  styleUrls: ['./campaign-form.component.scss'],
})
export class CampaignFormComponent
  implements OnInit, AfterViewInit, AfterContentInit
{
  public campaignForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    pitch: new FormControl('', [Validators.required]),
    language: new FormControl('', [Validators.required]),
    voice: new FormControl<AiVoice | null>(null, [Validators.required]),
  });
  public processing = false;
  public currentUser: Signal<UserModel | null | undefined>;
  public allowedFiles = '.jpg, .jpeg, .png, .doc, .docx, .xlsx, .pdf';
  public attachment?: File | null;
  public fileUrl?: string;
  public languages = [
    'Arabic',
    'Dutch',
    'English',
    'French',
    'German',
    'Kinyarwanda',
    'Polish',
    'Spanish',
  ];
  public voices = [
    { title: 'Jude (Male)', value: AiVoice.Jude },
    { title: 'Tara (Female)', value: AiVoice.Tara },
  ];
  public selectedVoice?: string;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { contactIds: string[] },
    private readonly dialogRef: MatDialogRef<CampaignFormComponent>,
    private readonly phoneBookService: PhoneBookService,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  ngOnInit(): void {
    this.fc.voice.valueChanges.subscribe((voice) => {
      this.selectedVoice = this.voices.find((d) => d.value === voice)?.title;
    });
  }

  ngAfterViewInit(): void {}

  ngAfterContentInit(): void {}

  get fc() {
    return this.campaignForm.controls;
  }

  create() {
    if (this.campaignForm.invalid) {
      this.campaignForm.markAllAsTouched();
      return;
    }

    const formData = this.campaignForm.value;
    const request: CreateContactGroupRequest = {
      ContactIds: this.data.contactIds,
      Name: formData.name!,
      SalePitch: formData.pitch!,
      UserId: this.currentUser()?.Id!,
      AttachmentFile: this.attachment!,
      Language: formData.language!,
      PreferredVoiceAI: formData.voice!,
    };
    this.processing = true;
    this.phoneBookService
      .createContactGroup(request)
      .pipe(finalize(() => (this.processing = false)))
      .subscribe({
        next: (response) => {
          this.store.dispatch(
            addOrUpdateContactGroup({ group: response.Data })
          );
          this.toast.success('Campaign created');
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.toast.error(httpErrorMessage(err));
        },
      });
  }

  onSelectFile(event: any) {
    const file: File = event.target.files[0];

    event.currentTarget.value = null;
    this.attachment = null;
    if (!accept(file, this.allowedFiles)) {
      this.toast.error('File type not supported');
      return;
    }

    if (file.size > 53_477_376) {
      this.toast.error(
        `${FileUtil.fileSizeFromByteToStr(file.size)} is greater than 50mb`
      );
      return;
    }
    this.attachment = file;
    this.fileUrl = URL.createObjectURL(file);
  }

  deleteFile() {
    this.attachment = null;
    this.fileUrl = undefined;
  }
}
