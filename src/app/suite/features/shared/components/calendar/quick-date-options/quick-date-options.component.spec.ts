import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickDateOptionsComponent } from './quick-date-options.component';

describe('QuickDateOptionsComponent', () => {
  let component: QuickDateOptionsComponent;
  let fixture: ComponentFixture<QuickDateOptionsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [QuickDateOptionsComponent]
    });
    fixture = TestBed.createComponent(QuickDateOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
