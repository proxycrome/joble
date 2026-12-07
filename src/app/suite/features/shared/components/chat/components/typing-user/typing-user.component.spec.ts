import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypingUserComponent } from './typing-user.component';

describe('TypingUserComponent', () => {
  let component: TypingUserComponent;
  let fixture: ComponentFixture<TypingUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ TypingUserComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypingUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
