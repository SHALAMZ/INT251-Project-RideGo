import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import type { Passenger } from '../types';

type State = { passenger: Passenger | null };

type Action = { type: 'login'; passenger: Passenger } | { type: 'logout' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'login':
      return { passenger: action.passenger };
    case 'logout':
      return { passenger: null };
    default:
      return state;
  }
}

function loadSession(): State {
  const saved = localStorage.getItem('ridego-passenger');
  return { passenger: saved ? (JSON.parse(saved) as Passenger) : null };
}

const PassengerContext = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function PassengerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadSession);

  // Keep the session after a page refresh
  useEffect(() => {
    if (state.passenger) localStorage.setItem('ridego-passenger', JSON.stringify(state.passenger));
    else localStorage.removeItem('ridego-passenger');
  }, [state.passenger]);

  return <PassengerContext.Provider value={{ state, dispatch }}>{children}</PassengerContext.Provider>;
}

export function usePassenger() {
  const context = useContext(PassengerContext);
  if (!context) throw new Error('usePassenger must be used inside PassengerProvider');
  return context;
}
