import React from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'font-awesome/css/font-awesome.css';
import './index.css';

import { Provider } from 'react-redux';
import { BrowserRouter, Route, Switch } from 'react-router-dom';

import App from './App';
import Auction from './pages/Auction';
import AddPlayer from './pages/AddPlayer';
import DraftResults from './pages/DraftResults';
import configureStores from './stores/configureStores';

// Compatibility for legacy code paths that read process.env.
window.process = window.process || { env: {} };
window.process.env = { ...import.meta.env, ...(window.process.env || {}) };

const store = configureStores();
const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <Provider store={store}>
    <BrowserRouter>
      <Switch>
        <Route exact path="/" component={App} />
        <Route path="/league/:leagueId/auction" component={Auction} />
        <Route path="/league/:leagueId/availableplayers" component={AddPlayer} />
        <Route path="/league/:leagueId/results" component={DraftResults} />
      </Switch>
    </BrowserRouter>
  </Provider>
);
