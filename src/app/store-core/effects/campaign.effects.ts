import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as CampaignActions from '@store/campaign.store/campaign.actions';
import { catchError, finalize, map, mergeMap, of } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { AiPhoneAgentService } from 'src/app/suite/features/shared/services/ai-phone-agent.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { PhoneBookService } from 'src/app/suite/features/shared/services/phone-book.service';

@Injectable()
export class CampaignEffects {
  $fetchUserCampaigns = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignActions.fetchUserCampaigns),
      mergeMap(({ page, pageSize, filter }) => {
        this.notifier.loading.next(true);
        return this.phoneBookService
          .getUserCampaigns(page, pageSize, filter)
          .pipe(
            finalize(() => {
              this.notifier.loading.next(false);
            }),
            map((response) => {
              if (page === 1)
                this.store.dispatch(CampaignActions.clearCampaigns());
              return CampaignActions.fetchUserCampaignsSuccess({
                campaigns: response.Data.Campaigns,
              });
            }),
            catchError((err) =>
              of(
                CampaignActions.fetchUserCampaignsFailure({
                  error: httpErrorMessage(err),
                })
              )
            )
          );
      })
    )
  );

  $createCampaign = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignActions.createCampaign),
      mergeMap(({ request }) => {
        return this.phoneBookService.createCampaign(request).pipe(
          map((response) => {
            this.aiPhoneAgentService
              .campaignDetails({
                campaign_id: response.Data.Id,
              })
              .subscribe({ next: () => {}, error: () => {} });
            return CampaignActions.createCampaignSuccess({
              campaign: response.Data,
            });
          }),
          catchError((err) =>
            of(
              CampaignActions.createCampaignFailure({
                error: httpErrorMessage(err),
              })
            )
          )
        );
      })
    )
  );

  $updateCampaign = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignActions.updateCampaign),
      mergeMap(({ request }) => {
        return this.phoneBookService.updateCampaign(request).pipe(
          map((response) => {
            return CampaignActions.updateCampaignSuccess({
              campaign: response.Data,
            });
          }),
          catchError((err) =>
            of(
              CampaignActions.updateCampaignFailure({
                error: httpErrorMessage(err),
              })
            )
          )
        );
      })
    )
  );

  $deleteCampaign = createEffect(() =>
    this.actions$.pipe(
      ofType(CampaignActions.deleteCampaign),
      mergeMap(({ id }) => {
        return this.phoneBookService.deleteCampaign(id).pipe(
          map((response) => {
            return CampaignActions.deleteCampaignSuccess({
              id,
            });
          }),
          catchError((err) =>
            of(
              CampaignActions.deleteCampaignFailure({
                error: httpErrorMessage(err),
                id,
              })
            )
          )
        );
      })
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly notifier: NotifierService,
    private readonly phoneBookService: PhoneBookService,
    private readonly aiPhoneAgentService: AiPhoneAgentService,
    private readonly store: Store
  ) {}
}
