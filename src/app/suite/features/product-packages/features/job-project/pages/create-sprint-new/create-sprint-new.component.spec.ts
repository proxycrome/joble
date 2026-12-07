import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateSprintNewComponent } from './create-sprint-new.component';

describe('CreateSprintNewComponent', () => {
  let component: CreateSprintNewComponent;
  let fixture: ComponentFixture<CreateSprintNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateSprintNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateSprintNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
