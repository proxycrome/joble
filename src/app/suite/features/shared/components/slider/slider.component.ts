import {
  AfterContentChecked,
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { PreloadService } from '../../services/preload.service';

declare var window: any;
const slideRatios = {
  '1x1': 'slider-item-ratio-1x1',
  '3x4': 'slider-item-ratio-3x4',
  '4x3': 'slider-item-ratio-4x3',
  '16x9': 'slider-item-ratio-16x9',
  '2x1': 'slider-item-ratio-2x1',
  '21x9': 'slider-item-ratio-21x9',
  '32x9': 'slider-item-ratio-32x9',
};

const slidesToShow: any = {
  '2': 'slider-item-show2',
  '3': 'slider-item-show3',
  '4': 'slider-item-show4',
  '5': 'slider-item-show5',
  '6': 'slider-item-show6',
};

@Component({
  selector: 'app-slider',
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class SliderComponent
  implements AfterContentChecked, AfterViewInit, OnInit, OnChanges
{
  @Input() autoPlay = false;
  @Input() slideIndex = 0;
  @Input() isVertical = false;
  @Input() ratio?: keyof typeof slideRatios;
  @Input() slideToShow?: keyof typeof slidesToShow;
  @Input() mobileShowTwoSlide = false;
  @Input() showNav = false;
  @Input() showIndicators = false;
  @Input() slideReveal = false;
  @Input() showLoading = false;
  @Input() snapStart = true;
  @Output() slideEnd = new EventEmitter<number>();
  @ViewChild('slider', { static: false }) slider!: ElementRef;
  @ViewChild('sliderContainer', { static: false }) sliderContainer!: ElementRef;
  @ViewChild('slideIndicators', { static: false })
  slideIndicators!: ElementRef<HTMLElement>;

  config: { [x: string]: boolean } = { 'zt-d-none': true };
  indicators: number[] = [];
  isLoading = true;
  activeIndex = 0;

  constructor(
    private cdref: ChangeDetectorRef,
    private preloadService: PreloadService
  ) {}

  ngAfterContentChecked(): void {
    if (this.indicators.length !== this.slideCount) {
      this.indicators = new Array(this.slideCount).fill(0);
      this.cdref.detectChanges();
    }
  }

  ngOnInit(): void {
    this.config['slider-nav-autoplay'] = this.autoPlay;
    this.config['vertical'] = this.isVertical;
    this.config['no-indicators'] = !this.showIndicators;
    this.config['slider-item-show2-sm'] = this.mobileShowTwoSlide;
    this.config['slider-item-reveal'] = this.slideReveal;

    if (this.ratio) {
      this.config['slider-item-ratio'] = !!this.ratio;
      this.config[slideRatios[this.ratio]] = !!this.ratio;
    }

    this.init();
  }

  ngAfterViewInit(): void {
    this.loadAssets().then(() => {
      this.isLoading = false;
      this.config['zt-d-none'] = false;
      const slider = this.slider.nativeElement;
      window.swiffyslider.initSlider(slider);
      window.swiffyslider.onSlideEnd(slider, () => {
        const indicators = this.slideIndicators.nativeElement;
        const activeIndicator: HTMLDivElement | null =
          indicators.querySelector('.active');
        let index = 0;
        if (activeIndicator) index = Number(activeIndicator.dataset['index']);
        this.slideEnd.emit(index);
      });
      this.slideTo(this.slideIndex);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    const slideIndex = changes['slideIndex'];
    if (slideIndex) {
      this.slideTo(this.slideIndex);
    }

    this.indicators = new Array(this.slideCount).fill(0);
    this.init();
  }

  get slideCount() {
    if (!this.sliderContainer) return 0;
    const container: HTMLElement = this.sliderContainer.nativeElement;
    return container.children.length;
  }

  slideTo(index = 0) {
    if (this.activeIndex === index) return;
    if (this.slider) {
      const element = this.slider.nativeElement;
      this.activeIndex = index;
      setTimeout(() => window.swiffyslider.slideTo(element, index), 100);
    }
  }

  next() {
    const index = this.activeIndex + 1;
    if (index < this.slideCount) {
      this.activeIndex = index;
    }
  }

  prev() {
    const index = this.activeIndex - 1;
    if (index >= 0) {
      this.activeIndex = index;
    } else {
      this.activeIndex = this.slideCount - 1;
    }
  }

  loadAssets() {
    const assets = [
      this.preloadService.loader({
        src: 'https://cdn.jsdelivr.net/npm/swiffy-slider@1.6.0/dist/js/swiffy-slider.min.js',
        tag: 'script',
        isAppend: true,
      }),
      this.preloadService.loader({
        src: 'https://cdn.jsdelivr.net/npm/swiffy-slider@1.6.0/dist/css/swiffy-slider.min.css',
        tag: 'link',
        isAppend: true,
      }),
    ];
    return Promise.all(assets);
  }

  init() {
    ['2', '3', '4', '5', '6'].forEach((d: any) => {
      this.config[slidesToShow[d]] = false;
    });
    if (this.slideToShow) {
      this.config[slidesToShow[this.slideToShow]] = true;
      this.config['slider-item-snapstart'] = this.snapStart;
    }
  }
}
