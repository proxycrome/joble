import { Component, ViewChild, ElementRef, Output, EventEmitter, OnInit, AfterViewInit} from '@angular/core';

@Component({
  selector: 'simple-editor',
  templateUrl: './simple-editor.component.html',
  styleUrls: ['./simple-editor.component.scss']
})
export class SimpleEditorComponent implements AfterViewInit {

  @Output()
  onInput = new EventEmitter<any>();

  @ViewChild('editor')
  editElement!: ElementRef;

  ngAfterViewInit(): void {
    this.editElement.nativeElement.addEventListener('input', () => {
      let text = (this.editElement.nativeElement.textContent);
      if(text) this.onInput.emit(text)
    })
  }
  execute(command: string) {
    this.editElement.nativeElement.focus();
    document.execCommand("bold", false)
  }
}
