import {
  Directive,
  Output,
  Input,
  EventEmitter,
  HostBinding,
  HostListener,
  OnInit,
} from '@angular/core';

@Directive({
  selector: '[appDragDrop]',
})
export class DragDropDirective implements OnInit {
  @Input() decorated = false;
  @Output() onFileDropped = new EventEmitter<any>();

  @HostBinding('style.background-color') private background = '';
  @HostBinding('style.border-color') private borderColor = '';
  @HostBinding('style.opacity') private opacity = '1';

  ngOnInit(): void {
    if (!this.decorated) {
      this.background = 'transparent';
      this.borderColor = 'transparent';
    }
  }

  //Dragover listener
  @HostListener('dragover', ['$event']) onDragOver(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
    this.background = '#fff3cf';
    this.borderColor = 'rgb(255, 147, 5)';
    this.opacity = '0.7';
  }

  //Dragleave listener
  @HostListener('dragleave', ['$event']) public onDragLeave(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
    if (this.decorated) {
      this.background = '';
      this.borderColor = '';
    } else {
      this.background = 'transparent';
      this.borderColor = 'transparent';
    }
    this.opacity = '1';
  }

  //Drop listener
  @HostListener('drop', ['$event']) public ondrop(evt: any) {
    evt.preventDefault();
    evt.stopPropagation();
    if (this.decorated) {
      this.background = '';
      this.borderColor = '';
    } else {
      this.background = 'transparent';
      this.borderColor = 'transparent';
    }
    this.opacity = '1';
    let files = evt.dataTransfer.files;
    if (files.length > 0) {
      this.onFileDropped.emit(files);
    }
  }
}
