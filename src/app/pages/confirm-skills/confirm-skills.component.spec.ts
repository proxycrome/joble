import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmSkillsComponent } from './confirm-skills.component';

describe('ConfirmSkillsComponent', () => {
  let component: ConfirmSkillsComponent;
  let fixture: ComponentFixture<ConfirmSkillsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ConfirmSkillsComponent]
    });
    fixture = TestBed.createComponent(ConfirmSkillsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
