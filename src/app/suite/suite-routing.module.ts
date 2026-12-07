import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotFoundPageComponent } from './features/not-found-page/not-found-page.component';
import { ProductPackagesComponent } from './features/product-packages/product-packages.component';
import { SuiteComponent } from './suite.component';

const routes: Routes = [
  { path: "", redirectTo: "pkg", pathMatch: 'full' },
  {
    path: "", component: ProductPackagesComponent, children: [
      {
        path: "pkg",
        loadChildren: () =>
           import('./features/product-packages/product-packages.module').then((m) => m.ProductPackagesModule)
      }
    ]
  },
  // { path: "not-found", component: NotFoundPageComponent},
  // { path: "**", redirectTo: "not-found", pathMatch: 'full'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SuiteRoutingModule { }