import React, { createContext, useState, useContext, ReactNode } from 'react';
import { translationsData } from './translations';

type TranslationKeys = keyof typeof translationsData.en;

interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: TranslationKeys, options?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const supportedLanguages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'ml', name: 'മലയാളം' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'ur', name: 'اردو' },
  { code: 'gu', name: 'ગુજરાતી' },
];

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<string>('en');

  const t = (key: TranslationKeys, options?: { [key: string]: string | number }): string => {
    const translations = translationsData[language as keyof typeof translationsData] || translationsData.en;
    let translation = translations[key] || key;

    if (options) {
        Object.keys(options).forEach(optionKey => {
            translation = translation.replace(new RegExp(`{{${optionKey}}}`, 'g'), String(options[optionKey]));
        });
    }
    return translation;
  };

  // The value object is created on each render, which ensures consumers re-render
  // when the language state changes. This is simpler and more robust for this use case.
  const value = {
      language,
      setLanguage,
      t
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
