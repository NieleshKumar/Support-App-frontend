import React from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthProvider } from '../Context/AuthProvider';
import Routes from './Routes';

/**
 * Wrap all providers here
 */

export default function Providers() {
  return (
    <PaperProvider>
      <AuthProvider>
        <Routes />
      </AuthProvider>
    </PaperProvider>
  );
}
