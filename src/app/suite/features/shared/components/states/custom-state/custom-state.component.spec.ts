import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomStateComponent } from './custom-state.component';

describe('CustomStateComponent', () => {
  let component: CustomStateComponent;
  let fixture: ComponentFixture<CustomStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomStateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
