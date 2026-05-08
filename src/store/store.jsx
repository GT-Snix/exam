/* ========================================
   Central State Store — Single Source of Truth
   React Context + useReducer
   ======================================== */

import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';

// Initial state shape
const initialState = {
  iss: {
    current: { lat: null, lng: null, speed: 0, location: 'Loading...', timestamp: null },
    history: [],
    speeds: [],
    error: null,
    loading: true,
  },
  news: {
    articles: [],
    lastFetched: null,
    fromCache: false,
    error: null,
    loading: true,
  },
  chat: {
    messages: [],
    isTyping: false,
    error: null,
  },
};

// Action types
const ACTIONS = {
  ISS_UPDATE: 'ISS_UPDATE',
  ISS_ERROR: 'ISS_ERROR',
  ISS_LOADING: 'ISS_LOADING',
  NEWS_UPDATE: 'NEWS_UPDATE',
  NEWS_ERROR: 'NEWS_ERROR',
  NEWS_LOADING: 'NEWS_LOADING',
  CHAT_ADD_MESSAGE: 'CHAT_ADD_MESSAGE',
  CHAT_TYPING: 'CHAT_TYPING',
  CHAT_ERROR: 'CHAT_ERROR',
};

function storeReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ISS_UPDATE:
      return {
        ...state,
        iss: {
          ...action.payload,
          error: null,
          loading: false,
        },
      };

    case ACTIONS.ISS_ERROR:
      return {
        ...state,
        iss: { ...state.iss, error: action.payload, loading: false },
      };

    case ACTIONS.ISS_LOADING:
      return {
        ...state,
        iss: { ...state.iss, loading: true },
      };

    case ACTIONS.NEWS_UPDATE:
      return {
        ...state,
        news: {
          articles: action.payload.articles,
          lastFetched: action.payload.lastFetched,
          fromCache: action.payload.fromCache,
          error: null,
          loading: false,
        },
      };

    case ACTIONS.NEWS_ERROR:
      return {
        ...state,
        news: { ...state.news, error: action.payload, loading: false },
      };

    case ACTIONS.NEWS_LOADING:
      return {
        ...state,
        news: { ...state.news, loading: true },
      };

    case ACTIONS.CHAT_ADD_MESSAGE: {
      const messages = [...state.chat.messages, action.payload];
      // Keep last 30 messages
      if (messages.length > 30) messages.shift();
      return {
        ...state,
        chat: { ...state.chat, messages, isTyping: false, error: null },
      };
    }

    case ACTIONS.CHAT_TYPING:
      return {
        ...state,
        chat: { ...state.chat, isTyping: action.payload },
      };

    case ACTIONS.CHAT_ERROR:
      return {
        ...state,
        chat: { ...state.chat, error: action.payload, isTyping: false },
      };

    default:
      return state;
  }
}

// Context
const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(storeReducer, initialState);

  const actions = useMemo(() => ({
    updateISS: (issData) => {
      dispatch({ type: ACTIONS.ISS_UPDATE, payload: issData });
    },

    issError: (error) => {
      dispatch({ type: ACTIONS.ISS_ERROR, payload: error });
    },

    updateNews: (newsData) => {
      dispatch({ type: ACTIONS.NEWS_UPDATE, payload: newsData });
    },

    newsError: (error) => {
      dispatch({ type: ACTIONS.NEWS_ERROR, payload: error });
    },

    addChatMessage: (message) => {
      dispatch({ type: ACTIONS.CHAT_ADD_MESSAGE, payload: message });
    },

    setChatTyping: (isTyping) => {
      dispatch({ type: ACTIONS.CHAT_TYPING, payload: isTyping });
    },

    chatError: (error) => {
      dispatch({ type: ACTIONS.CHAT_ERROR, payload: error });
    },
  }), []);

  return (
    <StoreContext.Provider value={{ state, actions }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export { ACTIONS };
