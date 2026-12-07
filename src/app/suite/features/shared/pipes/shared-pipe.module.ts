import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DiscardDecimalPipe } from './discard-decimal.pipe';
import { PreserveDecimalPipe } from './preserve-decimal.pipe';
import { SafePipe } from './safe.pipe';
import { TextWidthPipe } from './text-width.pipe';
import { TimeAgoPipe } from './time-ago.pipe';
import { SecondsToTimePipe } from './seconds-to-time.pipe';
import { DateFormatPipe } from './date-format.pipe';
import { NoBreakingSpacePipe } from './no-breaking-space.pipe';
import { SecondToTimePipe } from './second-to-time.pipe';
import { TimeDifferencePipe } from './time-difference.pipe';
import { TimestringToTimePipe } from './timestring-to-time.pipe';
import { TimeEstimatePipe } from './time-estimate.pipe';
import { TimeFormatPipe } from './time-format.pipe';

const exports = [
  DiscardDecimalPipe,
  PreserveDecimalPipe,
  TextWidthPipe,
  TimeAgoPipe,
  SecondsToTimePipe,
  NoBreakingSpacePipe,
  SecondToTimePipe,
  TimeDifferencePipe,
  TimestringToTimePipe,
  // TimeEstimatePipe,
  TimeFormatPipe,
];

@NgModule({
  declarations: exports,
  exports: [...exports, SafePipe, DateFormatPipe],
  imports: [CommonModule, SafePipe, DateFormatPipe],
})
export class SharedPipeModule {}
