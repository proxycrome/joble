import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DragdropSectionComponent } from './dragdrop-section.component';

describe('DragdropSectionComponent', () => {
  let component: DragdropSectionComponent;
  let fixture: ComponentFixture<DragdropSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DragdropSectionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DragdropSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
