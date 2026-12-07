import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogoIconsComponent } from './logo-icons.component';

describe('LogoIconsComponent', () => {
  let component: LogoIconsComponent;
  let fixture: ComponentFixture<LogoIconsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogoIconsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogoIconsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
