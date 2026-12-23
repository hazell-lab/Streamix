import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ToastProvider } from './context/ToastContext';
import { ProfilesProvider } from './context/ProfilesContext';
import { MyListProvider } from './context/MyListContext';
import { RecentlyViewedProvider } from './context/RecentlyViewedContext';
import { WatchProgressProvider } from './context/WatchProgressContext';
import { TrailerProvider } from './context/TrailerContext';
import './index.css';

// getElementById can return null, so check before rendering.
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Missing <div id="root"> in index.html');

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <ProfilesProvider>
          <MyListProvider>
            <RecentlyViewedProvider>
              <WatchProgressProvider>
                <TrailerProvider>
                  <App />
                </TrailerProvider>
              </WatchProgressProvider>
            </RecentlyViewedProvider>
          </MyListProvider>
        </ProfilesProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
