import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';

@Component({
  selector: 'circular-progress-bar',
  templateUrl: './circular-progress-bar.component.html',
  styleUrls: ['./circular-progress-bar.component.scss']
})
export class CircularProgressBarComponent implements OnChanges {

  @Input()
  progress: number = 0;

  @Input()
  color: string = '#CACACA';

  @ViewChild('progressBar')
  progressBar!: ElementRef;

  ngOnChanges(changes: SimpleChanges): void {
    this.updateProgress();
  }

  updateProgress() {
    let element = this.progressBar?.nativeElement
    if(element) {
      let style = `radial-gradient(closest-side, white 79%, transparent 80% 100%), conic-gradient(${this.color} ${this.progress}%, #CACACA 0)`;;
      element.style.background = style;
    }
  }
}
