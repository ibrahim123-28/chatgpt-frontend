// src/pages/Plans.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../Auth.css'; // We will add new styles to this file

export default function Plans() {
  const { user } = useAuth();

  return (
    <div className="auth-container plans-page-container">
      {/* Use auth-form as a wrapper, but add a new class for custom width */}
      <div className="auth-form plans-page-wrapper">
        
        <h2>Upgrade Your Plan</h2>
        <p className="plans-subtitle">Choose the plan that's right for your legacy.</p>
        
        <div className="plans-container">
          
          {/* --- Plan 1: Free --- */}
          <div className="plan-card">
            <h3 className="plan-title">Free</h3>
            <h2 className="plan-price">$0<span className="plan-per-month"> / mo</span></h2>
            <p className="plan-description">Get started with the basic AI experience.</p>
            
            <ul className="plan-features">
              <li className="feature-item"><span className="feature-icon check">✓</span> Standard Model (TinyLlama)</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> Full Conversation History</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> Light/Dark Mode</li>
              <li className="feature-item"><span className="feature-icon cross">✗</span> Pro Models (Llama 3.2, Llava)</li>
              <li className="feature-item"><span className="feature-icon cross">✗</span> Chat with Images (Vision)</li>
              <li className="feature-item"><span className="feature-icon cross">✗</span> Priority Support</li>
              <li className="feature-item"><span className="feature-icon cross">✗</span> Early access to new features</li>
            </ul>
            
            <button 
              className="auth-button" 
              disabled={!user || !user.is_pro} 
              style={{ marginTop: 'auto', background: 'var(--btn-bg-hover)' }}
            >
              Your Current Plan
            </button>
          </div>

          {/* --- Plan 2: Pro --- */}
          <div className="plan-card pro">
            <div className="best-value-tag">BEST VALUE</div>
            <h3 className="plan-title">Legacy Pro</h3>
            <h2 className="plan-price">$20<span className="plan-per-month"> / mo</span></h2>
            <p className="plan-description">Unlock the full power of your AI assistant.</p>
            
             <ul className="plan-features">
              <li className="feature-item"><span className="feature-icon check">✓</span> Standard Model (TinyLlama)</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> Full Conversation History</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> Light/Dark Mode</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> **Pro Models (Llama 3.2, Llava)**</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> **Chat with Images (Vision)**</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> **Priority Support**</li>
              <li className="feature-item"><span className="feature-icon check">✓</span> **Early access to new features**</li>
            </ul>
            
            <button className="auth-button upgrade-btn" style={{ marginTop: 'auto' }}>
              Upgrade to Pro
            </button>
          </div>

        </div>

        <p className="auth-link" style={{ marginTop: '2rem' }}>
          <Link to="/">Back to Chat</Link>
        </p>
      </div>
    </div>
  );
}