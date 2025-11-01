// src/hooks/useTheme.js
import { useState, useEffect } from 'react';

export const useTheme = () => {
  // Default to dark mode, or get preference from localStorage
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    // Apply the theme to the root <html> element
    document.documentElement.setAttribute('data-theme', theme);
    // Save the preference
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return { theme, toggleTheme };
};