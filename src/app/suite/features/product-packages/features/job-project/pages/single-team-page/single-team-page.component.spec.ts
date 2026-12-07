import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleTeamPageComponent } from './single-team-page.component';

describe('SingleTeamPageComponent', () => {
  let component: SingleTeamPageComponent;
  let fixture: ComponentFixture<SingleTeamPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SingleTeamPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SingleTeamPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
