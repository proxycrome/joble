import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphDateComponent } from './graph-date.component';

describe('GraphDateComponent', () => {
  let component: GraphDateComponent;
  let fixture: ComponentFixture<GraphDateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GraphDateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GraphDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
