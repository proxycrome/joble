import { createReducer, on } from '@ngrx/store';
import {
  chatSidebarAdapter as chatSidebarAdapter,
  initialChatSidebarState as initialChatSidebarState,
} from './chat-sidebar.state';
import { addToSidebar, removeFromSidebar } from './chat-sidebar.action';

export const chatSidebarReducer = createReducer(
  initialChatSidebarState,
  on(addToSidebar, (state, { sidebar }) => {
    const existingSidebar = state.entities[sidebar.chatId];

    if (existingSidebar) {
      return chatSidebarAdapter.updateOne(
        {
          changes: sidebar,
          id: sidebar.chatId,
        },
        state
      );
    }

    return chatSidebarAdapter.addOne(sidebar, state);
  }),
  on(removeFromSidebar, (state, { id }) => {
    return chatSidebarAdapter.removeOne(id, state);
  })
);
