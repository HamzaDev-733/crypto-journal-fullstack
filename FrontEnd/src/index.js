// 1. Import React + ReactDOM
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// 2. Bootstrap (grid + components used across the app, incl. navbar toggler JS)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

// 3. Global CSS (design tokens + shared patterns)
import './index.css';
import './assets/style.css';

// 2. Render App
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
