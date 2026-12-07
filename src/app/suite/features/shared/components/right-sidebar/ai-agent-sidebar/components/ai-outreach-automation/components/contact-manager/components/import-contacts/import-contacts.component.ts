import { Component, EventEmitter, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ImportContactsErrorComponent } from '../../modals/import-contacts-error/import-contacts-error.component';
import FileSaver from 'file-saver';
import * as xlsx from 'xlsx';
import accept from 'attr-accept';
import { ToastrService } from 'ngx-toastr';
import { CreateContactRequest } from 'src/app/suite/features/shared/models/contact';
import { PhoneBookService } from 'src/app/suite/features/shared/services/phone-book.service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { finalize } from 'rxjs';
import { Store } from '@ngrx/store';
import { addContacts } from '@store/contact.store';

enum ImportContactViews {
  Main,
  Success,
  Failure,
}

const Headers = ['Name', 'Email', 'Country_Code', 'Phone', 'Industry'];

@Component({
  selector: 'app-import-contacts',
  templateUrl: './import-contacts.component.html',
  styleUrls: ['./import-contacts.component.scss'],
})
export class ImportContactsComponent {
  @Output() goBack = new EventEmitter<void>();
  public view = ImportContactViews.Main;
  public ImportContactViews = ImportContactViews;
  public uploadedContacts: CreateContactRequest[] = [];
  public processing = false;

  constructor(
    private readonly dialog: MatDialog,
    private readonly phoneBookService: PhoneBookService,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {}

  onGoBack() {
    this.goBack.emit();
  }

  setView(view: ImportContactViews) {
    this.view = view;
  }

  onSelectFile(event: any) {
    const file: File = event.target.files[0];
    if (!accept(file, ['.csv', '.xlsx'])) {
      this.toast.error('File not supported');
      return;
    }

    event.currentTarget.value = '';
    this.processFile(file);
  }

  viewErrors() {
    this.dialog.open(ImportContactsErrorComponent, {
      width: '750px',
      data: { contacts: this.uploadedContacts },
    });
  }

  downloadTemplate() {
    FileSaver.saveAs(
      'assets/templates/contact-template.xlsx',
      'contact-template.xlsx'
    );
  }

  processFile(file: File) {
    const reader = new FileReader();

    reader.onload = (event) => {
      const result: ArrayBuffer = event.target?.result as ArrayBuffer;
      const data = new Uint8Array(result);
      const workbook = xlsx.read(data, { type: 'array' });

      // Assume first sheet contains the data
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Convert sheet to JSON
      const jsonData: any[][] = xlsx.utils.sheet_to_json(sheet, {
        header: 1,
        blankrows: false,
      });
      const headers: string[] = jsonData[0];

      if (headers.join().toLowerCase() !== Headers.join().toLowerCase()) {
        this.toast.error('Invalid column headers. Please use template');
        return;
      }

      this.uploadedContacts = jsonData
        .slice(1)
        .map(([Name, Email, CountryCode, PhoneNumber, Industry]) => {
          const hasError =
            !Name || !Email || !CountryCode || !PhoneNumber || !Industry;
          if (hasError && this.view !== ImportContactViews.Failure) {
            this.setView(ImportContactViews.Failure);
          }
          return {
            Name,
            Email,
            PhoneNumber: `${CountryCode}${PhoneNumber}`,
            Industry,
            UserId: '',
          };
        });

      if (this.view !== ImportContactViews.Failure) {
        this.processing = true;
        this.phoneBookService
          .createContacts({
            Contacts: this.uploadedContacts,
          })
          .pipe(finalize(() => (this.processing = false)))
          .subscribe({
            next: (response) => {
              this.setView(ImportContactViews.Success);
              this.store.dispatch(addContacts({ contacts: response.Data }));
            },
            error: (err) => {
              this.toast.error(httpErrorMessage(err));
              this.setView(ImportContactViews.Failure);
            },
          });
      }
    };

    reader.readAsArrayBuffer(file);
  }

  backToMain() {
    this.setView(ImportContactViews.Main);
  }
}
