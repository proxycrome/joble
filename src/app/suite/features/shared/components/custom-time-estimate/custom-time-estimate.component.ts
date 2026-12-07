import { Component, EventEmitter, Input, Output, ElementRef, HostListener, Renderer2, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-custom-time-estimate',
  templateUrl: './custom-time-estimate.component.html',
  styleUrls: ['./custom-time-estimate.component.scss']
})
export class CustomTimeEstimateComponent implements OnInit, OnDestroy {

  @Input() initialValue?: string;
  @Output() timeChange = new EventEmitter<any>();
  @Output() timeFinalized = new EventEmitter<any>();
  @Output() closeComponent = new EventEmitter<void>()
  @Input() topAlignement: any;
  @Input() leftAlignement: any;

  timeControl = new FormControl('');
  showTooltip = false;
  displayHours: any | null = null;

  private readonly MINUTES_PER_DAY = 1440;
  private readonly HOURS_PER_DAY = 8;
  private readonly DAYS_PER_WEEK = 7;
  private clickListener: (() => void) | null = null;

  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) { }

  ngOnInit() {
    if (this.initialValue) {
      this.timeControl.setValue(this.initialValue);
      this.convertToHours(this.initialValue);
    }

    this.timeControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(value => {
      if (value) {
        this.convertToHours(value);
      } else {
        this.displayHours = null;
      }
    });

    setTimeout(() => { // Ensures the component is fully rendered before listening
      this.clickListener = this.renderer.listen('document', 'mousedown', (event: Event) => {
        if (!this.elementRef.nativeElement.contains(event.target)) {
          console.log('Clicked outside app-assignee, closing it');
          this.closeComponent.emit();
        }
      });
    });
  }

  ngOnDestroy() {
    if (this.clickListener) {
      this.clickListener();
    }
  }

  private convertToHours(input: string): void {
    const cleanInput = input.toLowerCase().trim();
    let hours = 0;
    let minutes = 0; 
    let totalMinutes = 0;

    if (!cleanInput) {
      this.displayHours = null;
      this.timeChange.emit(0);
      return;
    }

    // Match patterns like "2 w", "3 d", "4 h", "10 m", "1 d 10 m"
    const regex = /(\d+)\s*([wdhm])/g;
    const matches = [...cleanInput.matchAll(regex)];

    if (matches.length > 0) {
      matches.forEach(match => {
        const value = parseInt(match[1], 10);
        const unit = match[2];

        switch (unit) {
          case 'w':
            hours += value * this.HOURS_PER_DAY * this.DAYS_PER_WEEK;  // Weeks to hours
            break;
          case 'd':
            hours += value * this.HOURS_PER_DAY;  // Days to hours
            break;
          case 'h':
            hours += value;  // Directly use the hours
            break;
          case 'm':
            minutes += value;  // Store minutes
            break;
        }
      });

      // If there are any minutes, convert them to hours
      totalMinutes = hours * 60 + minutes;
      const displayHours = Math.floor(totalMinutes / 60);
      const displayMinutes = totalMinutes % 60;

      // Set display values
      this.displayHours = { hours: displayHours, minutes: displayMinutes };
  
      // Emit the result in hours and minutes
      this.timeChange.emit({ hours: displayHours, minutes: displayMinutes });
    } else {
      // Handle invalid input
      this.displayHours = null;
      this.timeChange.emit(0);
    }
}


  clearInput(): void {
    this.timeControl.setValue('');
    this.displayHours = null;
    this.timeChange.emit(0);
  }

  onBlur(): void {
    // // Format the input on blur if needed
    // const value = this.timeControl.value;
    // if (value) {
    //   this.convertToHours(value);
    // }
  }

  onHoursClick(): void {
    if (this.displayHours !== null) {
      this.timeControl.setValue(`${this.displayHours}h`);
      this.timeFinalized.emit(this.displayHours);
    }
  }

  @HostListener('document:click', ['$event.target'])
  onClickOutside(target: HTMLElement) {
    if (!this.elementRef.nativeElement.contains(target)) {
      this.closeComponent.emit();
    }
  }

}
