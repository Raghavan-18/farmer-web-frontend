import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LanguageContext } from '../lib/LanguageContext';
import { translations } from '../lib/translations';

export default function LanguagePage() {
  const { setLanguage } = useContext(LanguageContext);
  const navigate = useNavigate();

  const handleLanguageSelect = (lang) => {
    setLanguage(lang);
    navigate('/HomePage');
  };

  return (
    <div className="language-page-container">
      <div className="language-header">
        <h1 className="choose-lang-en">{translations.en.chooseLanguage}</h1>
        <h1 className="choose-lang-ta">{translations.ta.chooseLanguage}</h1>
        <p className="subtitle-en">{translations.en.selectComfortable}</p>
        <p className="subtitle-ta">{translations.ta.selectComfortable}</p>
      </div>

      <div className="language-options">
        <button 
          className="lang-btn" 
          onClick={() => handleLanguageSelect('en')}
        >
          <div className="lang-info">
            <span className="lang-flag">🇬🇧</span>
            <div className="lang-text">
              <h2>{translations.en.english}</h2>
              <p>{translations.en.continueEnglish}</p>
            </div>
          </div>
          <div className="arrow-icon">→</div>
        </button>

        <button 
          className="lang-btn lang-btn-ta" 
          onClick={() => handleLanguageSelect('ta')}
        >
          <div className="lang-info">
            <span className="lang-flag">🇮🇳</span>
            <div className="lang-text">
              <h2>{translations.ta.tamil}</h2>
              <p>{translations.ta.continueTamil}</p>
            </div>
          </div>
          <div className="arrow-icon arrow-ta">→</div>
        </button>
      </div>
    </div>
  );
}
