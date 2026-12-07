import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BounceLoadingComponent } from './bounce-loading.component';

describe('BounceLoadingComponent', () => {
  let component: BounceLoadingComponent;
  let fixture: ComponentFixture<BounceLoadingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ BounceLoadingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BounceLoadingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
