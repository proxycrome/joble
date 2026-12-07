import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TablePaginationTwoComponent } from './table-pagination-two.component';

describe('TablePaginationTwoComponent', () => {
  let component: TablePaginationTwoComponent;
  let fixture: ComponentFixture<TablePaginationTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TablePaginationTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TablePaginationTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
