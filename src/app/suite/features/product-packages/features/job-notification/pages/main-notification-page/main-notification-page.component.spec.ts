import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainNotificationPageComponent } from './main-notification-page.component';

describe('MainNotificationPageComponent', () => {
  let component: MainNotificationPageComponent;
  let fixture: ComponentFixture<MainNotificationPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MainNotificationPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MainNotificationPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
