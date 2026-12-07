import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ScheduledMessageModel } from 'src/app/suite/features/shared/models/chat/message-schedule';

export interface ScheduledMessageState
  extends EntityState<ScheduledMessageModel> {
  isLoading: boolean;
  isDataLoaded: boolean;
  hasError: string | null;
  totalCount: number;
  pageSize: number;
  pageNumber: number;
}

export const scheduleMessageAdapter: EntityAdapter<ScheduledMessageModel> =
  createEntityAdapter<ScheduledMessageModel>({
    selectId: (schedule: ScheduledMessageModel) => `${schedule.id}`,
  });

export const initialScheduleMessageState: ScheduledMessageState =
  scheduleMessageAdapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0,
  });

export const { selectAll, selectEntities, selectIds, selectTotal } =
  scheduleMessageAdapter.getSelectors();

export const getScheduledMessageState =
  createFeatureSelector<ScheduledMessageState>('scheduledMessage');
