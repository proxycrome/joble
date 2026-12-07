import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StackedAvatarsComponent } from './stacked-avatars.component';

describe('StackedAvatarsComponent', () => {
  let component: StackedAvatarsComponent;
  let fixture: ComponentFixture<StackedAvatarsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StackedAvatarsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StackedAvatarsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
