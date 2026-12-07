import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { SchedulerMessage } from 'src/app/suite/features/shared/models/ai-scheduler/scheduler';

export interface AiSchedulerMessageState extends EntityState<SchedulerMessage> {
  isLoading: boolean;
  isDataLoaded: boolean;
  hasError: string | null;
  totalCount: number;
  pageSize: number;
  pageNumber: number;
  isStreaming: boolean;
}

export const aiSchedulerMessageAdapter: EntityAdapter<SchedulerMessage> =
  createEntityAdapter<SchedulerMessage>({
    selectId: (message: SchedulerMessage) => `${message.message_id}`,
  });

export const initialAiSchedulerState: AiSchedulerMessageState =
  aiSchedulerMessageAdapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0,
    isStreaming: false,
  });

export const { selectAll, selectEntities, selectIds, selectTotal } =
  aiSchedulerMessageAdapter.getSelectors();

export const getAiSchedulerMessageState =
  createFeatureSelector<AiSchedulerMessageState>('aiSchedulerMessages');
