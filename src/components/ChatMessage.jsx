import React, { useContext, useState, useEffect } from "react";
import { LanguageContext } from "../lib/LanguageContext";
import { translations } from "../lib/translations";

function ChatMessage({ role, content, meta, image, onDelete }) {
  const { language } = useContext(LanguageContext);
  const t = translations[language];
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      // Cleanup speech if component unmounts while speaking
      if (isPlaying) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isPlaying]);

  const toggleSpeech = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      window.speechSynthesis.cancel(); // Cancel any current speech
      const utterance = new SpeechSynthesisUtterance(content);
      utterance.lang = language === "ta" ? "ta-IN" : "en-US";
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  return (
    <div className={`message-row ${role}`}>
      <div className="message-content">
        <div className="avatar">{role === "assistant" ? "FA" : t.you}</div>
        <div className="message-bubble">
          <button className="delete-msg-btn" onClick={onDelete} title={t.deleteMessage}>
            ✕
          </button>
          {image && <img src={image} alt="Uploaded crop" className="chat-image" />}
          {content}
          
          {role === "assistant" && (
            <div className="voice-controls" style={{ marginTop: '10px' }}>
              <button 
                onClick={toggleSpeech} 
                className={`voice-btn ${isPlaying ? 'playing' : ''}`}
                title={isPlaying ? t.stopVoice : t.playVoice}
                style={{
                  background: 'transparent',
                  border: '1px solid currentColor',
                  color: isPlaying ? '#ffcdd2' : 'inherit',
                  padding: '5px 10px',
                  borderRadius: '15px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'all 0.2s',
                  opacity: 0.8
                }}
              >
                {isPlaying ? (
                  <>
                    <span style={{ fontSize: '1.1rem' }}>⏹️</span> {t.stopVoice}
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: '1.1rem' }}>🔊</span> {t.playVoice}
                  </>
                )}
              </button>
            </div>
          )}

          {meta ? (
            <div className="message-meta">
              <span>
                {meta.clarification_needed
                  ? t.needMoreDetails
                  : t.hopeThisHelps}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default ChatMessage;
