import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintSectionsComponent } from './sprint-sections.component';

describe('SprintSectionsComponent', () => {
  let component: SprintSectionsComponent;
  let fixture: ComponentFixture<SprintSectionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SprintSectionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SprintSectionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
