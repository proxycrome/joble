import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppTrayOneComponent } from './app-tray-one.component';

describe('AppTrayOneComponent', () => {
  let component: AppTrayOneComponent;
  let fixture: ComponentFixture<AppTrayOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppTrayOneComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppTrayOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
