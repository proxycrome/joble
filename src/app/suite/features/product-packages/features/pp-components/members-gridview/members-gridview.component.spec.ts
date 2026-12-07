import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MembersGridviewComponent } from './members-gridview.component';

describe('MembersGridviewComponent', () => {
  let component: MembersGridviewComponent;
  let fixture: ComponentFixture<MembersGridviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MembersGridviewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MembersGridviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
