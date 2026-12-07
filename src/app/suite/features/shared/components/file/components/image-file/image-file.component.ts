import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileDto } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

@Component({
  selector: 'app-image-file',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './image-file.component.html',
  styleUrls: ['./image-file.component.scss'],
})
export class ImageFileComponent implements OnInit {
  @Input({ required: true }) file!: FileDto;
  public width = 1000;
  public height = 1000;

  constructor() {}

  ngOnInit(): void {
    const image = new Image();
    image.onload = () => {
      this.width = image.width;
      this.height = image.height;
    };
    image.src = this.file.url;
  }
}
