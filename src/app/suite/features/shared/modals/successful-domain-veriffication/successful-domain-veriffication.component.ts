import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-successful-domain-veriffication',
  templateUrl: './successful-domain-veriffication.component.html',
  styleUrls: ['./successful-domain-veriffication.component.scss']
})
export class SuccessfulDomainVerifficationComponent implements OnInit {

  constructor(public dialogRef: MatDialogRef<SuccessfulDomainVerifficationComponent>) { }

  ngOnInit() {
  }

}
