import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MemberChipComponent } from './member-chip.component';

describe('MemberChipComponent', () => {
  let component: MemberChipComponent;
  let fixture: ComponentFixture<MemberChipComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MemberChipComponent]
    });
    fixture = TestBed.createComponent(MemberChipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
