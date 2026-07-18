// 1. Import React + Router
import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import RoutesFile from './Routes';
import { AuthProvider } from './context/AuthContext';

// 2. App Component
function App() {
  return (
    <Router>
      <AuthProvider>
        <RoutesFile />
      </AuthProvider>
    </Router>
  );
}

// 3. Export
export default App;
