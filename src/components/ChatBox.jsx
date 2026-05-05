import React, { useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";
import LoadingIndicator from "./LoadingIndicator";

function ChatBox({ 
  messages, 
  setMessages,
  isLoading, 
  currentChatId,
  isTemporaryChat,
  setChats
}) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  function deleteMessage(messageId) {
    setMessages((prev) => {
      const updated = prev.filter((m) => m.id !== messageId);
      if (currentChatId && !isTemporaryChat) {
        setChats((prevChats) =>
          prevChats.map((c) =>
            c.id === currentChatId ? { ...c, messages: updated } : c
          )
        );
      }
      return updated;
    });
  }

  return (
    <section className="message-list">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          role={message.role}
          content={message.content}
          meta={message.meta}
          image={message.image}
          onDelete={() => deleteMessage(message.id)}
        />
      ))}
      {isLoading ? (
        <div className="message-row assistant">
          <div className="message-content">
            <div className="avatar">FA</div>
            <div className="message-bubble">
              <LoadingIndicator />
            </div>
          </div>
        </div>
      ) : null}
      <div ref={scrollRef} />
    </section>
  );
}

export default ChatBox;
