import React, { useMemo, useRef } from "react";
import { requestAdvisory } from "../lib/api";
import { formatAdvisoryReply } from "../lib/utils";
import { LanguageContext } from "../lib/LanguageContext";
import { translations } from "../lib/translations";

function ChatInput({
  queryText,
  setQueryText,
  attachedImage,
  setAttachedImage,
  crop,
  setCrop,
  growthStage,
  setGrowthStage,
  isLoading,
  setIsLoading,
  setMessages,
  setChats,
  currentChatId,
  setCurrentChatId,
  isTemporaryChat,
  cropOptions,
  growthStageOptions,
  error,
  setError,
  uid
}) {
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isRecording, setIsRecording] = React.useState(false);
  const { language } = React.useContext(LanguageContext);
  const t = translations[language];

  const canSend = useMemo(
    () => (queryText.trim().length >= 8 || !!attachedImage) && !isLoading,
    [queryText, attachedImage, isLoading],
  );

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  function handlePaste(e) {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.type.indexOf("image") !== -1) {
        const file = item.getAsFile();
        const reader = new FileReader();
        reader.onloadend = () => {
          setAttachedImage(reader.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event);
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current.mimeType });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64AudioMessage = reader.result.split(',')[1];
          handleSubmit(null, base64AudioMessage);
        };
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setError("");
    } catch (err) {
      console.error("Microphone access error:", err);
      setError("Microphone access is required for voice input.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  async function handleSubmit(event, base64Audio = null) {
    if (event) event.preventDefault();
    if (!canSend && !base64Audio) return;

    if (crop === "" || growthStage === "") {
      setError(t.selectCropAndType);
      return;
    }

    const contentStr = base64Audio ? (t.voiceMessage || "[Voice Message]") : queryText.trim();
    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: contentStr,
      image: attachedImage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setError("");
    setIsLoading(true);

    try {
      const response = await requestAdvisory({
        crop,
        growth_stage: growthStage,
        query_text: base64Audio ? "" : queryText.trim(),
        image_data: attachedImage ? attachedImage.split(",")[1] : null,
        audio_data: base64Audio,
        uid: uid,
        language: language
      });

      if (base64Audio && response.transcript) {
        setMessages((prev) => prev.map(m => m.id === userMessage.id ? { ...m, content: response.transcript } : m));
      }

      // Artificial delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: formatAdvisoryReply(response),
        meta: response ? {
          intent: response.intent,
          confidence: response.confidence,
          clarification_needed: response.clarification_needed,
        } : null,
      };

      setMessages((prev) => {
        const updated = [...prev, assistantMessage];
        if (!isTemporaryChat) {
          const chatId = currentChatId || `chat-${Date.now()}`;
          const titleText = (base64Audio && response.transcript) ? response.transcript : contentStr;
          setChats((prevChats) => {
            const existingIndex = prevChats.findIndex((c) => c.id === chatId);
            const chatTitle = titleText.substring(0, 30) + "...";
            const chatData = {
              id: chatId,
              title: chatTitle,
              messages: updated,
              crop,
              growthStage,
              updatedAt: Date.now(),
            };

            if (existingIndex >= 0) {
              const updatedChats = [...prevChats];
              updatedChats[existingIndex] = chatData;
              return updatedChats;
            }
            return [chatData, ...prevChats];
          });
          if (!currentChatId) setCurrentChatId(chatId);
        }
        return updated;
      });

      if (!base64Audio) {
        setQueryText("");
      }
      setAttachedImage(null);
    } catch (requestError) {
      setError(requestError.message);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          content: "I could not process that request right now. Please review the query details and try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      {attachedImage && (
        <div className="image-preview-container">
          <img src={attachedImage} alt="Preview" className="composer-image-preview" />
          <button 
            type="button" 
            className="remove-image-btn" 
            onClick={() => setAttachedImage(null)}
          >
            ✕
          </button>
        </div>
      )}
      <div className="composer-input-area">
        <div className="composer-main-column">
          <div className="selector-pills">
            <button 
              type="button" 
              className="image-upload-btn"
              onClick={() => fileInputRef.current?.click()}
              title={t.uploadImage}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
            </button>
            <button
              type="button"
              className={`voice-upload-btn ${isRecording ? 'recording' : ''}`}
              onClick={isRecording ? stopRecording : startRecording}
              title={isRecording ? t.stopRecording || "Stop recording" : t.recordVoice || "Record voice"}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                color: isRecording ? '#ff4d4d' : 'var(--ink-soft)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'color 0.2s'
              }}
            >
              {isRecording ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="6" width="12" height="12" rx="2" ry="2"></rect></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
              )}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: "none" }} 
              accept="image/*"
              onChange={handleImageUpload}
            />
            <select
              className="pill-select"
              value={crop}
              onChange={(event) => setCrop(event.target.value)}
            >
              <option value="" disabled>{t.crop}</option>
              {cropOptions.map((option) => (
                <option value={option} key={option}>
                  {t.cropOptions[option] || option}
                </option>
              ))}
            </select>
            <select
              className="pill-select"
              value={growthStage}
              onChange={(event) => setGrowthStage(event.target.value)}
            >
              <option value="" disabled>{t.type}</option>
              {growthStageOptions.map((option) => (
                <option value={option} key={option}>
                  {t.growthStageOptions[option] || option}
                </option>
              ))}
            </select>
          </div>
          <textarea
            placeholder={t.placeholder}
            value={queryText}
            onChange={(event) => setQueryText(event.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            rows={1}
          />
        </div>
        <button 
          className="send-button" 
          type="submit" 
          disabled={!canSend}
          title={!canSend ? t.enterAtLeast8Chars : t.sendMessage}
        >
          {isLoading ? t.thinking : t.send}
        </button>
      </div>
      <div className="composer-footer">
        <span className="hint">{t.minimumChars}</span>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
    </form>
  );
}

export default ChatInput;
