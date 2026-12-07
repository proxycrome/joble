import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppTrayTwoComponent } from './app-tray-two.component';

describe('AppTrayTwoComponent', () => {
  let component: AppTrayTwoComponent;
  let fixture: ComponentFixture<AppTrayTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppTrayTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppTrayTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
