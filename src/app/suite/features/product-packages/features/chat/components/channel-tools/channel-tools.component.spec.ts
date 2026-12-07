import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChannelToolsComponent } from './channel-tools.component';

describe('ChannelToolsComponent', () => {
  let component: ChannelToolsComponent;
  let fixture: ComponentFixture<ChannelToolsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChannelToolsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChannelToolsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
