// src/pages/Settings.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme'; // <-- Import our new hook
import { useAuth } from '../context/AuthContext'; // <-- Import useAuth
import '../Auth.css';

export default function Settings() {
  const { theme, toggleTheme } = useTheme(); // <-- Use the hook
  const { apiClient } = useAuth();
  const navigate = useNavigate();

  const handleClearAll = async () => {
    if (!window.confirm("Are you sure? This will delete all your conversations permanently.")) {
      return;
    }
    
    try {
      await apiClient.delete('/conversations/all');
      alert("All conversations cleared.");
      navigate('/'); // Go back to a fresh chat page
    } catch (error) {
      console.error("Failed to clear conversations:", error);
      alert("An error occurred. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form" style={{ maxWidth: '500px' }}>
        <h2>Settings</h2>
        
        <div className="auth-field">
          <label>Theme</label>
          <button 
            className="auth-button" 
            onClick={toggleTheme} 
            style={{background: '#555', textTransform: 'capitalize'}}
          >
            Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
          </button>
        </div>

        <div className="auth-field" style={{marginTop: '2rem'}}>
          <label>Clear All Conversations</label>
          <button 
            className="auth-button" 
            onClick={handleClearAll} 
            style={{background: 'var(--btn-danger-bg)'}}
          >
            Clear All (Permanent)
          </button>
        </div>

        <p className="auth-link" style={{ marginTop: '2rem' }}>
          <Link to="/">Back to Chat</Link>
        </p>
      </div>
    </div>
  );
}