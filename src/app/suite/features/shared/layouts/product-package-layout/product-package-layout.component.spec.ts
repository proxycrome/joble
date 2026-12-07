import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductPackageLayoutComponent } from './product-package-layout.component';

describe('ProductPackageLayoutComponent', () => {
  let component: ProductPackageLayoutComponent;
  let fixture: ComponentFixture<ProductPackageLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductPackageLayoutComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductPackageLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
