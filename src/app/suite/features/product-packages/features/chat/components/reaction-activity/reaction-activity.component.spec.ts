import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReactionActivityComponent } from './reaction-activity.component';

describe('ReactionActivityComponent', () => {
  let component: ReactionActivityComponent;
  let fixture: ComponentFixture<ReactionActivityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReactionActivityComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReactionActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
