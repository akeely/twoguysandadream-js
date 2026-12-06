import React from 'react';
import ReactDOM from 'react-dom';
import $ from 'jquery';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'font-awesome/css/font-awesome.css';
import './index.css';

import { Provider } from 'react-redux';
import { Route } from 'react-router';
import { ConnectedRouter } from 'react-router-redux';
import createHistory from 'history/createBrowserHistory';

import App from './App';
import Auction from './pages/Auction';
import AddPlayer from './pages/AddPlayer';
import DraftResults from './pages/DraftResults';
import configureStores from './stores/configureStores';

// Compatibility for legacy globals and env usage.
window.jQuery = window.$ = $;
window.process = window.process || { env: {} };
window.process.env = { ...import.meta.env, ...(window.process.env || {}) };

const history = createHistory();
const store = configureStores(history);

ReactDOM.render(
  <Provider store={store}>
    <ConnectedRouter history={history}>
      <div>
        <Route exact path="/" component={App} />
        <Route path="/league/:leagueId/auction" component={Auction} />
        <Route path="/league/:leagueId/availableplayers" component={AddPlayer} />
        <Route path="/league/:leagueId/results" component={DraftResults} />
      </div>
    </ConnectedRouter>
  </Provider>,
  document.getElementById('root')
);
