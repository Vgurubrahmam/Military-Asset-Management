// src/utils/test-utils.jsx
import React from 'react';
import { render as rtlRender } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';

/**
 * Custom render function that wraps component with providers
 * @param {React.Component} ui - Component to render
 * @param {Object} options - Additional render options
 * @returns {Object} RTL render result
 */
const render = (ui, { route = '/', ...renderOptions } = {}) => {
  window.history.pushState({}, 'Test page', route);

  const Wrapper = ({ children }) => (
    <BrowserRouter>
      <AuthProvider>
        {children}
      </AuthProvider>
    </BrowserRouter>
  );

  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
};

// Export everything from RTL
export * from '@testing-library/react';
export { render };
