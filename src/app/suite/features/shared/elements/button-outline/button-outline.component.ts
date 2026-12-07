import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button-outline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button-outline.component.html',
  styleUrls: ['./button-outline.component.scss'],
})
export class ButtonOutlineComponent implements OnInit {
  @Input() styles?: Record<string, string>;

  constructor() {}

  ngOnInit(): void {
    try {
      if (typeof this.styles === 'string') {
        this.styles = JSON.parse(this.styles);
      }
    } catch (error) {
      console.log(error);
    }
  }
}
