import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BotGroupMessageComponent } from './bot-group-message.component';

describe('BotGroupMessageComponent', () => {
  let component: BotGroupMessageComponent;
  let fixture: ComponentFixture<BotGroupMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BotGroupMessageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BotGroupMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
