import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import * as ScheduleActions from '@store/schedule.store';
import { catchError, map, mergeMap, of, tap } from "rxjs";
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { ScheduleModel } from "src/app/suite/features/shared/models/others/schedule.model";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";
import { ScheduleService } from "src/app/suite/features/shared/services/schedule.service";


@Injectable()
export class ScheduleEffects {
    loadSchedules$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ScheduleActions.fetchSchedules),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({compId}) =>
                this.schedule$.getSchedules(compId)
                .pipe(
                    map((res: any) => {
                        this.notifier.updateLoading(false)
                        return ScheduleActions.fetchSchedulesSuccess({result: res})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(ScheduleActions.fetchSchedulesFailure({err: httpErrorMessage(err)}))
                    })
                )
            ) 
        )
    )

    addSchedules$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ScheduleActions.addSchedules),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({schedule}) =>
                this.schedule$.addSchedule(schedule)
                .pipe(
                    map((res: any) => {
                        this.notifier.updateLoading(false)
                        return ScheduleActions.addSchedulesSuccess({schedule: res})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(ScheduleActions.addSchedulesFailure({err: httpErrorMessage(err)}))
                    })
                )
            ) 
        )
    )

    updateSchedules$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ScheduleActions.updateSchedule),
            tap(() => this.notifier.updateLoading(true)),
            mergeMap(({updates}) =>
                this.schedule$.updateSchedule(updates)
                .pipe(
                    map((res: any) => {
                        this.notifier.updateLoading(false)
                        return ScheduleActions.updateSchedulesSuccess({schedule: res})
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(ScheduleActions.updateSchedulesFailure({err: httpErrorMessage(err)}))
                    })
                )
            ) 
        )
    )

    scheduleAdapter(schedule: any) {
        let item = schedule;
        return item
    }

    constructor(
        private notifier: NotifierService, 
        private schedule$: ScheduleService,
        private actions$: Actions
        ) {
        
    }
}
