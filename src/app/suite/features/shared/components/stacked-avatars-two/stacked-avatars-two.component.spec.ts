import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StackedAvatarsTwoComponent } from './stacked-avatars-two.component';

describe('StackedAvatarsTwoComponent', () => {
  let component: StackedAvatarsTwoComponent;
  let fixture: ComponentFixture<StackedAvatarsTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StackedAvatarsTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StackedAvatarsTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
