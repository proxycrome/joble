import { DateFormatPipe } from './date-format.pipe';

describe('DateOrdinalPipe', () => {
  it('create an instance', () => {
    const pipe = new DateFormatPipe();
    expect(pipe).toBeTruthy();
  });
});
