import {
  Component,
  Inject,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import JsPDF from 'jspdf';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import FileSaver from 'file-saver';
import { ToastrService } from 'ngx-toastr';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AiSophiaAvatarComponent } from 'src/app/suite/features/shared/components/avatar/ai-jane-avatar/ai-sophia-avatar.component';
import { AiService } from 'src/app/suite/features/shared/services/ai.service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { AppService } from 'src/app/app.service';
import { UploadDocumentPayload } from 'src/app/suite/features/shared/models/project/meeting.model';

@Component({
  selector: 'app-save-agenda',
  standalone: true,
  imports: [CommonModule, AiSophiaAvatarComponent, MatProgressSpinnerModule],
  templateUrl: './save-agenda.component.html',
  styleUrls: ['./save-agenda.component.scss'],
})
export class SaveAgendaComponent implements OnInit {
  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public imageBaseUrl = environment.assetsImagesBaseUrl;
  public processing = false;

  constructor(
    public readonly dialogRef: MatDialogRef<SaveAgendaComponent>,
    @Inject(MAT_DIALOG_DATA)
    public readonly data: {
      element: HTMLElement;
      title?: string;
      meetingId?: string;
      subsequentMeetingId?: string;
    },
    private readonly aiService: AiService,
    private readonly appService: AppService,
    private readonly meetingService: MeetingService,
    private readonly toastr: ToastrService
  ) {}

  ngOnInit(): void {}

  extractHTML() {
    return new Promise<{ html: string; encoded: string }>((resolve, reject) => {
      const width = 1300;
      const html = document.createElement('html');
      const head = document.createElement('head');
      const body = document.createElement('body');
      const container = document.createElement('div');
      const style = document.createElement('style');
      style.innerHTML = `body{padding-top: 10px}
      header {
        display: table;
        border-radius: 16px;
        background-color: #4a148c;
        padding-left: 56px;
        overflow: hidden;
        background-position: center;
        background-size: contain;
        width: 100%;
      }

    header .title {
      color: #ffffff;
      text-align: center;
      font-size: 48px;
      font-weight: 700;
      display: inline-block;
    }

    .tm-table {
      display: table;
    }

    .tm-table-row {
      display: table-row;
    }

    .tm-table-cell {
      display: table-cell;
    }

    .tm-v-middle {
      vertical-align: middle;
    }

    .tm-text-center {
      text-align: center;
    }

    .tm-text-right {
      text-align: right;
    }

    .inner-header {
      border-bottom: 1px solid #3f698d;
      padding-bottom: 24px;
      margin-bottom: 34px;
      width: 100%;
    }
    
    .inner-header .title {
      color: #596780;
      font-size: 25px;
      font-weight: 700;
      line-height: 103.7%;
    }

    .tm-d-inline-block {
      display: inline-block;
    }

    .tm-mr-1 {
      margin-right: 5px;
    }

    .tm-mr-2 {
      margin-right: 10px;
    }

    .tm-mr-3 {
      margin-right: 15px;
    }

    .tm-ml-1 {
      margin-left: 5px;
    }

    .tm-ml-2 {
      margin-left: 10px;
    }

    .tm-ml-3 {
      margin-left: 15px;
    }

    .card-tag {
      border-radius: 8px;
      background-color: #07c0ea;
      color: #ffffff;
      font-size: 16px;
      font-weight: 700;
      line-height: 103.7%;
      display: inline-block;
      padding: 8px 16px;
    }

    .body-text {
      font-weight: 300;
      font-size: 14px;
      line-height: 1.5;
      margin: 0px;
    }

    .tm-d-block {
      display: block;
    }

    .tm-ml-auto {
      margin-left: auto !important;
    }

    .tm-w-100 {
      width: 100%;
    }


          .mat-content{display: table; justify-content: space-between; align-items: center; width: 100%;}.mat-expansion-panel-body{padding: 0 12px 10px}mat-panel-title{width: 100%;}.mat-expansion-indicator {display: none;}`;
      container.style.width = `${width}px`;
      container.style.margin = `0 auto`;

      setTimeout(() => {
        const node = this.data.element.cloneNode(true);
        container.appendChild(node);
        container.append(style);
        head.appendChild(style);
        body.appendChild(container);
        html.appendChild(head);
        html.appendChild(body);

        const exportHTML = html.outerHTML;
        const encoded = btoa(unescape(encodeURIComponent(exportHTML)));
        resolve({ html: exportHTML, encoded });
      }, 1000);
    });
  }

  async toPDF(html: string) {
    return new Promise<Blob>((resolve, reject) => {
      const pdf = new JsPDF({
        orientation: 'p',
        format: 'a4',
        unit: 'px',
        hotfixes: ['px-scaling'],
        compress: true,
        putOnlyUsedFonts: true,
      });
      const pWidth = pdf.internal.pageSize.width;
      const width = 1300;
      const margin = 20;
      const scale = (pWidth - margin * 2) / width;

      pdf.html(html, {
        html2canvas: {
          backgroundColor: '#fafafa',
          scale,
          letterRendering: true,
          allowTaint: true,
          useCORS: true,
          svgRendering: true,
          async: true,
          imageTimeout: 5000,
        },
        x: 0,
        y: 0,
        autoPaging: 'text',
        margin,
        windowWidth: width,
        width,
        fontFaces: [],
        image: { type: 'png', quality: 0.5 },
        callback: (doc) => {
          resolve(doc.output('blob'));
        },
      });
    });
  }

  saveAs({
    file,
    filename,
    skipDownload,
  }: {
    file: File;
    filename: string;
    skipDownload: boolean;
  }) {
    if (skipDownload) {
      if (this.data.meetingId) {
        const request: UploadDocumentPayload = {
          Files: [file],
          MeetingId: this.data.meetingId,
          SubsequentMeetingId: this.data.subsequentMeetingId,
        };

        if (this.data.subsequentMeetingId) {
          request.ReoccuringDeleteOptions = 1;
        }

        this.meetingService.uploadDocument(request).subscribe({
          next: () => {
            this.toastr.success('Agenda added to meeting attachments', 'Saved');
            return this.dialogRef.close();
          },
          error: (err) => {
            this.toastr.error(httpErrorMessage(err));
          },
        });
        return;
      }
      return this.dialogRef.close(file);
    }

    FileSaver.saveAs(file, filename);
    this.dialogRef.close();
  }

  async download(skipDownload = false) {
    if (this.processing) return;
    this.processing = true;

    try {
      const elements = this.data.element.querySelectorAll<HTMLElement>(
        'mat-expansion-panel-header'
      );
      for (let i = 0; i < elements.length; i++) {
        const element = elements[i];
        if (element !== null) {
          const expanded =
            element.attributes.getNamedItem('aria-expanded')?.value === 'true';
          !expanded && element.click();

          const indicator = element.querySelector<HTMLElement>(
            '.mat-expansion-indicator'
          );
          if (indicator) {
            indicator.style.display = 'none';
          }
        }
      }

      const { html, encoded } = await this.extractHTML();

      const filename = `${(this.data.title || 'meeting-agenda-joble')
        .split(' ')
        .join('-')}.pdf`;

      // this.aiService.generatePDF(encoded).subscribe({
      //   next: (result) => {
      //     const pdfFile = new File([result], filename);
      //     this.saveAs({ file: pdfFile, filename, skipDownload });
      //     this.processing = false;
      //   },
      //   error: (err) => {
      //     this.processing = false;
      //     this.toastr.error(httpErrorMessage(err), 'Oops');
      //   },
      // });

      this.appService.convertHTMLToPDF(html, filename).subscribe({
        next: (result) => {
          const pdfFile = new File([result], filename);
          this.saveAs({ file: pdfFile, filename, skipDownload });
          this.processing = false;
        },
        error: (err) => {
          this.processing = false;
          this.toastr.error(httpErrorMessage(err), 'Oops');
        },
      });

      // const result = await this.toPDF(html);
      // const pdfFile = new File([result], filename);
      // this.saveAs({ file: pdfFile, filename, skipDownload });
      // this.processing = false;
    } catch (error) {
      this.processing = false;
      this.toastr.error('Failed to generate PDF', 'Oops');
    }
  }
}
