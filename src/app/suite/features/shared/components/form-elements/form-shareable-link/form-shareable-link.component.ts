import { AfterViewInit, Component, EventEmitter, Input, OnChanges, Output, AfterContentInit } from '@angular/core';
import { FieldConfig } from '../../../models/form/field-config';
import { FormControl, Validators } from '@angular/forms';
import { Clipboard } from '@angular/cdk/clipboard';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'form-shareable-link',
  templateUrl: './form-shareable-link.component.html',
  styleUrls: ['./form-shareable-link.component.scss']
})
export class FormShareableLinkComponent {
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() labelFontSize: string = '16px';
  @Input() shareableLink: string = '';
  
  @Output() fieldValue = new EventEmitter();
  @Output() fieldFiles = new EventEmitter();
  
  myInput: FormControl = new FormControl;


  constructor(private toastr: ToastrService, private clipboard: Clipboard) {

  }
  
  ngAfterContentInit() {
    let { disabled, validation, value } = this.config;
     console.log(disabled, validation, value)
    this.myInput = new FormControl({ disabled, value }, validation);
    this.exportValue();
  }

  ngOnChanges() {
      this.myInput.patchValue(this.config.value)
  }

  exportValue() {    
    this.fieldValue.emit(this.myInput.value)
  }
  
  exportFiles(files: any) {
    setTimeout(() => {
      this.fieldFiles.emit(files)
    }, 1000);
  }


  copyToClipboard() {
    if (!this.shareableLink) return;
    this.clipboard.copy(this.shareableLink);
    this.toastr.info('Link copied to clipboard');
  }

  shareUrl(url?: string) {
    // if (!url) return;
    // this.shareService
    //   .openShareDialog(url, 'Hi, sharing this meeting link with you')
    //   .pipe(take(1))
    //   .subscribe();
  }

}
