import React, { useContext } from "react";
import { LanguageContext } from "../lib/LanguageContext";
import { translations } from "../lib/translations";

function Sidebar({ 
  chats, 
  setChats,
  currentChatId, 
  setCurrentChatId,
  setMessages,
  setCrop,
  setGrowthStage,
  isTemporaryChat, 
  onToggleTemporaryChat 
}) {
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  function switchToChat(chatId) {
    const chat = chats.find((c) => c.id === chatId);
    if (chat) {
      setCurrentChatId(chatId);
      setMessages(chat.messages);
      setCrop(chat.crop || "");
      setGrowthStage(chat.growthStage || "");
    }
  }

  function startNewChat() {
    setCurrentChatId(null);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: t.welcomeAssistant,
      },
    ]);
    setCrop("");
    setGrowthStage("");
  }

  function deleteChat(chatId, event) {
    event.stopPropagation();
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (currentChatId === chatId) {
      startNewChat();
    }
  }

  return (
    <aside className="sidebar">
      <button className="new-chat-btn" onClick={startNewChat}>
        <span>+</span> {t.newChat}
      </button>

      <div className="sidebar-section">
        <div className="section-header">
          <h3>{t.recentHistory}</h3>
        </div>
        <div className="history-list">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`history-item ${currentChatId === chat.id ? "active" : ""}`}
              onClick={() => switchToChat(chat.id)}
            >
              <span className="chat-icon">💬</span>
              <span className="chat-title">{chat.title}</span>
              <button
                className="delete-chat-btn"
                onClick={(e) => deleteChat(chat.id, e)}
                title="Delete chat"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        <label className="temp-chat-toggle">
          <input
            type="checkbox"
            checked={isTemporaryChat}
            onChange={(e) => {
              onToggleTemporaryChat(e.target.checked);
              if (e.target.checked) startNewChat();
            }}
          />
          <span className="toggle-label">{t.temporaryChat}</span>
        </label>
        <div className="sidebar-user">
          <div className="avatar">FA</div>
          <span>{t.farmerAssistant}</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
