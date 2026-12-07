import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SearchboxUsersComponent } from './searchbox-users.component';

describe('SearchboxUsersComponent', () => {
  let component: SearchboxUsersComponent;
  let fixture: ComponentFixture<SearchboxUsersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SearchboxUsersComponent]
    });
    fixture = TestBed.createComponent(SearchboxUsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
