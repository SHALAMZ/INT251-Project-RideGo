import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { PassengerProvider } from './context/PassengerContext';
import { router } from './router';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PassengerProvider>
      <RouterProvider router={router} />
    </PassengerProvider>
  </StrictMode>,
);
