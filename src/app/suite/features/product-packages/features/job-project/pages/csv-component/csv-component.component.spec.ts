import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsvComponentComponent } from './csv-component.component';

describe('CsvComponentComponent', () => {
  let component: CsvComponentComponent;
  let fixture: ComponentFixture<CsvComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsvComponentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsvComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
