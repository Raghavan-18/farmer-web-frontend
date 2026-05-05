import { useState, useEffect, useContext } from "react";
import { auth } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { LanguageContext } from "../lib/LanguageContext";
import { translations } from "../lib/translations";

export function useChatState() {
  const { language } = useContext(LanguageContext) || { language: 'en' };
  const t = translations[language || 'en'];
  
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isTemporaryChat, setIsTemporaryChat] = useState(false);
  const [crop, setCrop] = useState("");
  const [growthStage, setGrowthStage] = useState("");
  const [queryText, setQueryText] = useState("");
  const [attachedImage, setAttachedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [uid, setUid] = useState(null);

  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content: t.welcomeAssistant,
    },
  ]);

  // Update welcome message if language changes and we only have the welcome message
  useEffect(() => {
    setMessages((prevMessages) => {
      if (prevMessages.length === 1 && prevMessages[0].id === "welcome") {
        return [
          {
            id: "welcome",
            role: "assistant",
            content: t.welcomeAssistant,
          },
        ];
      }
      return prevMessages;
    });
  }, [language, t.welcomeAssistant]);

  // Listen for Auth changes and fetch history
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUid(user.uid);
        try {
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/history/${user.uid}`);
          const data = await response.json();
          if (data.success && data.history) {
            // Map Firestore history to our local chats structure
            const mappedChats = data.history.map(item => ({
              id: item.id,
              title: item.title || item.crop + " issue",
              crop: item.crop,
              growthStage: item.growthStage,
              messages: item.messages || []
            }));
            setChats(mappedChats);
          }
        } catch (err) {
          console.error("Failed to fetch history:", err);
        }
      } else {
        setUid(null);
        setChats([]);
      }
    });

    return () => unsubscribe();
  }, [isTemporaryChat]);

  return {
    chats,
    setChats,
    currentChatId,
    setCurrentChatId,
    isTemporaryChat,
    setIsTemporaryChat,
    crop,
    setCrop,
    growthStage,
    setGrowthStage,
    queryText,
    setQueryText,
    attachedImage,
    setAttachedImage,
    isLoading,
    setIsLoading,
    error,
    setError,
    messages,
    setMessages,
    uid
  };
}
