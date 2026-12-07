import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddProjectTopbarComponent } from './add-project-topbar.component';

describe('AddProjectTopbarComponent', () => {
  let component: AddProjectTopbarComponent;
  let fixture: ComponentFixture<AddProjectTopbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddProjectTopbarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddProjectTopbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
