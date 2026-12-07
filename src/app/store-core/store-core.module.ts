import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { reducers, metaReducers } from './store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { EffectsModule } from '@ngrx/effects';
import { PersistStateModule } from '@ngrx-addons/persist-state';
import localForage from 'localforage';
import { BeforeAppInit } from '@ngrx-addons/common';
import { debounceTime, map, Observable, tap } from 'rxjs';

const storageKeyPrefix = 'joble-store';
@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    StoreModule.forRoot(reducers, { metaReducers }),
    EffectsModule.forRoot([]),
    StoreDevtoolsModule.instrument({ maxAge: 25 }),

    PersistStateModule.forRoot<typeof reducers>({
      states: Object.keys(reducers).map((key: any) => ({
        key,
        storage: localForage.createInstance({
          driver: localForage.INDEXEDDB,
          name: 'joble-store',
          description: 'Manage joble application state',
          storeName: 'Joble Store',
          version: 1,
        }),
        runGuard: () => typeof window !== 'undefined',
        source: (state: Observable<any>) =>
          state.pipe(
            debounceTime(100)
            // map((state) => JSON.parse(JSON.stringify(state)))
          ),
        storageKey: `${storageKeyPrefix}-${key}@store`,
        migrations: [],
        skip: 1,
      })),
      storageKeyPrefix,
      strategy: BeforeAppInit,
    }),
  ],
})
export class StoreCoreModule {}
