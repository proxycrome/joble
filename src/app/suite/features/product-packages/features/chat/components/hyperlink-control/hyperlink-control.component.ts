import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-hyperlink-control',
  templateUrl: './hyperlink-control.component.html',
  styleUrls: ['./hyperlink-control.component.css'],
})
export class HyperlinkControlComponent implements OnInit {
  nameField: FormControl = new FormControl();
  urlField: FormControl = new FormControl();
  constructor(
    fb: FormBuilder,
    private dialogRef: MatDialogRef<HyperlinkControlComponent>,
    @Inject(DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    if (this.data) {
      this.nameField.patchValue(this.data.name);
      this.urlField.patchValue(this.data.url);
    }
  }

  close() {
    this.dialogRef.close();
  }

  submitUrl() {
    this.dialogRef.close({
      data: { name: this.nameField.value, url: this.urlField.value },
    });
  }
}
