import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { apiKeys, ApiKeyRole } from '../config/apiKeys';

interface ApiKeyContextType {
  apiKey: string | null;
  setApiKeyForRole: (role: ApiKeyRole) => void;
  clearApiKey: () => void;
}

const ApiKeyContext = createContext<ApiKeyContextType | undefined>(undefined);

export const useApiKey = () => {
  const context = useContext(ApiKeyContext);
  if (!context) {
    throw new Error('useApiKey must be used within an ApiKeyProvider');
  }
  return context;
};

export const ApiKeyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [apiKey, setApiKey] = useState<string | null>(null);

  const setApiKeyForRole = useCallback((role: ApiKeyRole) => {
    const key = apiKeys[role];
    if (key && key.includes('YOUR_') && key.includes('_API_KEY_HERE')) {
        console.warn(`Using a placeholder API key for role: ${role}. Please replace it in config/apiKeys.ts.`);
    }
    setApiKey(key);
  }, []);

  const clearApiKey = useCallback(() => {
    setApiKey(null);
  }, []);

  const value = { apiKey, setApiKeyForRole, clearApiKey };

  return (
    <ApiKeyContext.Provider value={value}>
      {children}
    </ApiKeyContext.Provider>
  );
};