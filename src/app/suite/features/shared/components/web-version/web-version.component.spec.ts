import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WebVersionComponent } from './web-version.component';

describe('WebVersionComponent', () => {
  let component: WebVersionComponent;
  let fixture: ComponentFixture<WebVersionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [WebVersionComponent]
    });
    fixture = TestBed.createComponent(WebVersionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
