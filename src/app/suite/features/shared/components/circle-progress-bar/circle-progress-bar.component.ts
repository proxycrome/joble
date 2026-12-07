import {
  Component,
  Input,
  ViewChild,
  ElementRef,
  OnInit,
  ViewContainerRef,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CircleUtils } from '../../utils/circle.util';

@Component({
  selector: 'app-circle-progress-bar',
  imports: [],
  templateUrl: './circle-progress-bar.component.html',
  styleUrls: ['./circle-progress-bar.component.scss'],
  standalone: true,
})
export class CircleProgressBarComponent implements OnInit, OnChanges {
  @Input() public progress: number = 0;
  @Input() public size: number = 40;
  @Input() public color: string = 'orange';
  @ViewChild('progressBar', { static: true })
  public progressBar!: ElementRef<SVGPathElement>;

  public fontSize = 10;
  constructor(private readonly viewConteiner: ViewContainerRef) {}

  ngOnInit(): void {
    const container: HTMLElement = this.viewConteiner.element.nativeElement;
    container.style.width = `${this.size}px`;
    container.style.height = `${this.size}px`;
    container.style.borderRadius = '50%';
    this.fontSize = this.size / 4.5;
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.drawCircle();
  }

  drawCircle() {
    const degree = (this.progress / 100) * 360;
    const startAngle = -90;
    const endAngle = degree - 90;
    const radius = 10;
    const spread = 2;
    const x = 12;
    const y = 12;

    this.progressBar.nativeElement.setAttribute(
      'd',
      CircleUtils.describeArc(x, y, radius, spread, startAngle, endAngle)
    );
  }
}
