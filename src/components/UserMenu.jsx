import React, { useState, useEffect, useRef } from "react";
import { auth } from "../lib/firebase";
import { signOut, onAuthStateChanged, sendEmailVerification } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { LanguageContext } from "../lib/LanguageContext";
import { translations } from "../lib/translations";

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const { language } = React.useContext(LanguageContext);
  const t = translations[language];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        navigate("/");
      }
    });

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      unsubscribe();
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Logout Error:", error.message);
    }
  };

  if (!user) return null;

  return (
    <div className="user-menu-container" ref={menuRef}>
      <button 
        className="three-dots-btn" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="User Menu"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
        </svg>
      </button>

      {isOpen && (
        <div className="user-menu-dropdown">
          <button onClick={() => { setShowProfile(true); setIsOpen(false); }}>
            👤 {t.profile}
          </button>
          <div className="menu-divider"></div>
          <button onClick={() => { navigate("/LanguagePage"); setIsOpen(false); }}>
            🌐 {t.language}
          </button>
          <div className="menu-divider"></div>
          <button onClick={handleLogout} className="logout-btn">
            🚪 {t.logout}
          </button>
        </div>
      )}

      {showProfile && (
        <div className="modal-overlay" onClick={() => setShowProfile(false)}>
          <div className="modal-content profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.farmerProfile}</h3>
              <button className="close-btn" onClick={() => setShowProfile(false)}>&times;</button>
            </div>
            <div className="modal-body profile-details">
              <div className="profile-avatar-large">
                {user.displayName ? user.displayName[0].toUpperCase() : user.email[0].toUpperCase()}
              </div>
              <div className="profile-info-grid">
                <div className="info-item">
                  <label>Full Name</label>
                  <p>{user.displayName || "Not set"}</p>
                </div>
                <div className="info-item">
                  <label>{t.email}</label>
                  <p>
                    {user.email} 
                    <span 
                      className={`verification-badge ${user.emailVerified ? 'verified' : 'unverified'}`}
                      style={{ 
                        marginLeft: '8px', 
                        fontSize: '0.7rem', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        background: user.emailVerified ? 'rgba(16, 163, 127, 0.2)' : 'rgba(255, 77, 77, 0.2)',
                        color: user.emailVerified ? 'var(--accent)' : '#ff4d4d',
                        border: '1px solid currentColor'
                      }}
                    >
                      {user.emailVerified ? t.verified : t.unverified}
                    </span>
                  </p>
                  {!user.emailVerified && (
                    <button 
                      className="resend-email-btn"
                      onClick={async () => {
                        await sendEmailVerification(user);
                        alert(t.verificationSent);
                      }}
                    >
                      {t.resendVerification}
                    </button>
                  )}
                </div>
                <div className="info-item">
                  <label>{t.userId}</label>
                  <p className="uid-text">{user.uid}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
