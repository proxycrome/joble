import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditMessageCardComponent } from './edit-message-card.component';

describe('EditMessageCardComponent', () => {
  let component: EditMessageCardComponent;
  let fixture: ComponentFixture<EditMessageCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditMessageCardComponent]
    });
    fixture = TestBed.createComponent(EditMessageCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
