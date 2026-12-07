import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FavoriteContactFeedComponent } from './favorite-contact-feed.component';

describe('FavoriteContactFeedComponent', () => {
  let component: FavoriteContactFeedComponent;
  let fixture: ComponentFixture<FavoriteContactFeedComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FavoriteContactFeedComponent]
    });
    fixture = TestBed.createComponent(FavoriteContactFeedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
