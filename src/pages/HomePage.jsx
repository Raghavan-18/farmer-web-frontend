import React from "react";
import { useChatState } from "../hooks/useChatState";
import Sidebar from "../components/Sidebar";
import ChatBox from "../components/ChatBox";
import ChatInput from "../components/ChatInput";
import UserMenu from "../components/UserMenu";
import { LanguageContext } from "../lib/LanguageContext";
import { translations } from "../lib/translations";

const cropOptions = ["wheat", "rice", "maize", "tomato", "potato", "cotton"];
const growthStageOptions = ["seedling", "vegetative", "flowering", "fruiting", "maturity"];

export default function HomePage() {
  const state = useChatState();
  const { isTemporaryChat, setIsTemporaryChat } = state;
  const { language } = React.useContext(LanguageContext);
  const t = translations[language];

  return (
    <div className={`app-shell ${isTemporaryChat ? "temporary-mode" : ""}`}>
      <Sidebar 
        {...state}
        onToggleTemporaryChat={setIsTemporaryChat}
      />

      <main className="chat-pane">
        <header className="chat-header">
          <div style={{ flex: 1 }}>
            <h2>{t.chatAssistantTitle}</h2>
            <p>{t.chatAssistantSubtitle}</p>
          </div>
          <UserMenu />
        </header>

        <ChatBox {...state} />

        <ChatInput 
          {...state}
          cropOptions={cropOptions}
          growthStageOptions={growthStageOptions}
        />
      </main>
    </div>
  );
}
