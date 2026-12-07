import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiSidebarMenuComponent } from './ai-sidebar-menu.component';

describe('AiSidebarMenuComponent', () => {
  let component: AiSidebarMenuComponent;
  let fixture: ComponentFixture<AiSidebarMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AiSidebarMenuComponent]
    });
    fixture = TestBed.createComponent(AiSidebarMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
