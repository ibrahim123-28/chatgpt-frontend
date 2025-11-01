// src/pages/Chat.jsx - v5 (Complete, with Sidebar and Vision)
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import "../Chat.css";
import { Link } from 'react-router-dom';

export default function Chat() {
  // We must get 'isGuest' from our Auth context
  const { user, apiClient, logout, isGuest } = useAuth();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [currentModel, setCurrentModel] = useState('tinyllama');
  
  const [image, setImage] = useState(null); 
  const fileInputRef = useRef(null); 

  
  const fetchConversations = async () => {
    if (isGuest) return; // Guests have no conversations
    try {
      const response = await apiClient.get('/conversations');
      if (response.status === 200) { setConversations(response.data); }
    } catch (error) { console.error("Failed to fetch conversations:", error); }
  };

  useEffect(() => {
    // Only fetch if logged in
    if (user && !isGuest) { 
      fetchConversations(); 
    }
  }, [user, isGuest]); // Run when user or guest state changes

  const handleNewChat = () => {
    setMessages([]);
    setConversationId(null);
    setInput('');
    setImage(null);
  };

  const handleLoadConversation = async (id) => {
    if (isGuest) return;
    setIsLoading(true);
    setMessages([]);
    setImage(null);
    try {
      const response = await apiClient.get(`/conversations/${id}`);
      setMessages(response.data.messages); 
      setConversationId(response.data.conversation_id);
    } catch (error) { console.error("Error loading conversation:", error);
    } finally { setIsLoading(false); }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      setImage(reader.result);
      // Auto-select the vision model and warn if not pro
      if (user && user.is_pro) {
        setCurrentModel('llava');
      } else {
        alert("Vision model is a Pro feature. Please upgrade to use this image.");
        // We still set the model, but the backend will block it
        setCurrentModel('llava');
      }
    };
    e.target.value = null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!input.trim() && !image) || isLoading) return;

    const modelToSend = image ? 'llava' : currentModel;
    
    // Pro check (blocks guests AND free users)
    if (modelToSend !== 'tinyllama' && (!user || !user.is_pro)) {
      alert("You must upgrade to Pro to use this model. Please select TinyLlama (Fast).");
      return;
    }
    
    const userMessage = { 
      sender: 'user', 
      text: input,
      image: image 
    };
    setMessages((prev) => [...prev, userMessage, { sender: 'ai', text: '' }]);
    setIsLoading(true);
    
    const messageToSend = input;
    const imageToSend = image;
    setInput('');
    setImage(null);

    let lastProcessedIndex = 0;
    
    try {
      await apiClient.post('/chat', {
        message: messageToSend,
        conversation_id: conversationId,
        model: modelToSend,
        image: imageToSend,
      }, {
        responseType: 'text', 
        onDownloadProgress: (progressEvent) => {
            const data = progressEvent.currentTarget.responseText;
            const newText = data.substring(lastProcessedIndex); 
            const lines = newText.split('\n');
            const incompleteLine = lines.pop() || '';
            
            for (const jsonLine of lines) {
              if (jsonLine.trim()) {
                try {
                  const parsedData = JSON.parse(jsonLine);
                  // Metadata only comes for logged-in users
                  if (parsedData.type === 'metadata' && !isGuest) { 
                    setConversationId(parsedData.conversation_id);
                    setConversations(prevConvos => [
                      { id: parsedData.conversation_id, title: parsedData.title }, ...prevConvos
                    ]);
                  } else if (parsedData.message && parsedData.message.content) {
                    const aiToken = parsedData.message.content;
                    setMessages(prev => {
                      const allButLast = prev.slice(0, -1);
                      const lastMessage = prev[prev.length - 1];
                      const updatedLastMessage = { ...lastMessage, text: lastMessage.text + aiToken };
                      return [...allButLast, updatedLastMessage];
                    });
                  }
                } catch (e) { }
              }
            }
            lastProcessedIndex = data.length - incompleteLine.length;
        }
      });
    } catch (error) {
      console.error('Error fetching AI response:', error);
      if (error.response && error.response.status === 403) {
         setMessages(prev => {
            const allButLast = prev.slice(0, -1);
            const lastMessage = prev[prev.length - 1];
            const updatedLastMessage = { ...lastMessage, text: error.response.data.message };
            return [...allButLast, updatedLastMessage];
          });
      } else {
        setMessages(prev => {
          const allButLast = prev.slice(0, -1);
          const lastMessage = prev[prev.length - 1];
          const updatedLastMessage = { ...lastMessage, text: 'Sorry, I am having trouble connecting.' };
          return [...allButLast, updatedLastMessage];
        });
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDeleteConversation = async (e, id) => {
    e.stopPropagation();
    if (isGuest || !window.confirm("Are you sure you want to delete this chat?")) return;

    try {
      await apiClient.delete(`/conversations/${id}`);
      setConversations(prev => prev.filter(convo => convo.id !== id));
      if (conversationId === id) handleNewChat();
    } catch (error) {
      console.error("Failed to delete chat:", error);
    }
  };
  
  // --- THIS IS THE CORRECTED JSX ---
  return (
    <div className={`chat-container ${isSidebarOpen && !isGuest ? 'sidebar-open' : 'sidebar-closed'} ${isGuest ? 'guest-mode' : ''}`}>
      
      {/* --- 1. SIDEBAR (This was missing) --- */}
      {!isGuest && (
        <div className="sidebar">
          
          <div className="sidebar-top">
            <button onClick={handleNewChat} className="new-chat-btn">
              <span>+</span> New Chat
            </button>
            <div className="conversation-list">
              {conversations.map(convo => (
                <div key={convo.id} className="convo-item-container">
                  <button 
                    className="convo-item-btn" 
                    onClick={() => handleLoadConversation(convo.id)}
                  >
                    {convo.title}
                  </button>
                  <button 
                    className="convo-delete-btn"
                    onClick={(e) => handleDeleteConversation(e, convo.id)}
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="sidebar-footer">
            <Link to="/plans" className="sidebar-menu-btn upgrade-btn">
              <span>🚀</span> Upgrade to Plus
            </Link>
            <div className="user-menu">
              <Link to="/settings" className="sidebar-menu-btn">
                <span>⚙️</span> Settings
              </Link>
              <button className="sidebar-menu-btn" onClick={logout}>
                <span>👤</span> {user?.email} (Logout)
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* --- 2. MAIN CHAT AREA --- */}
      <div className="main-chat-area">
        
        <div className="chat-header">
          {/* Hide toggle if guest */}
          {!isGuest && (
            <button className="sidebar-toggle-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              {isSidebarOpen ? '❮' : '❯'}
            </button>
          )}
          
          <div className="model-selector">
            <label htmlFor="model-select">Model:</label>
            <select 
              id="model-select"
              value={currentModel} 
              onChange={(e) => setCurrentModel(e.target.value)}
              disabled={!!image} // Disable selector if image is attached
            >
              <option value="tinyllama">TinyLlama (Fast)</option>
              
              <option 
                value="llava" 
                disabled={!user || !user.is_pro}
              >
                Llava (Vision) {!user || !user.is_pro ? '🔒' : ''}
              </option>
              
              <option 
                value="llama3.2" 
                disabled={!user || !user.is_pro}
              >
                Llama 3.2 (Pro) {!user || !user.is_pro ? '🔒' : ''}
              </option>
            </select>
          </div>
        </div>

        {/* Chat Window */}
        <div className="chat-window">
          {messages.length === 0 && !isLoading && (
            <div className="empty-chat-message">
              <h2>Your Legacy Chat</h2>
              {isGuest && <p>You are in guest mode. Your history will not be saved.</p>}
              {!isGuest && <p>Ask me anything to start a new conversation.</p>}
            </div>
          )}
          
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender}`}>
              {msg.image && (
                <img src={msg.image} alt="User upload" className="message-image" />
              )}
              {msg.text.split('\n').map((line, i) => <p key={i}>{line || '\u00A0'}</p>)}
            </div>
          ))}

          {isLoading && messages.length > 0 && messages[messages.length-1].text === '' && (
            <div className="message ai"> <span className="typing-indicator"></span> </div>
          )}
          {isLoading && messages.length === 0 && (
             <div className="message ai"> <span className="typing-indicator"></span> </div>
          )}
        </div>

        {/* Chat Input Area */}
        <div className="chat-input-area">
          <form className="chat-input-form" onSubmit={handleSubmit}>
            
            <input 
              type="file" 
              accept="image/*"
              style={{ display: 'none' }}
              ref={fileInputRef}
              onChange={handleImageUpload}
            />
            <button 
              type="button" 
              className="attach-btn" 
              title="Attach image"
              onClick={() => fileInputRef.current.click()}
            >
              📎
            </button>
            
            {image && (
              <div className="image-thumbnail-container">
                <img src={image} alt="Thumbnail" className="image-thumbnail" />
                <button 
                  type="button" 
                  className="image-remove-btn" 
                  onClick={() => setImage(null)}
                >
                  ×
                </button>
              </div>
            )}

            <input
              type="text"
              className="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={image ? "Ask about the image..." : "Ask me anything..."}
              disabled={isLoading}
            />
            <button 
              type="submit" 
              className="send-btn" 
              disabled={isLoading || (!input.trim() && !image)}
            >
              ⬆
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}