import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HyperlinkControlComponent } from './hyperlink-control.component';

describe('HyperlinkControlComponent', () => {
  let component: HyperlinkControlComponent;
  let fixture: ComponentFixture<HyperlinkControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HyperlinkControlComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HyperlinkControlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
