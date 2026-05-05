import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../lib/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile, 
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [statusModal, setStatusModal] = useState({ show: false, message: "", title: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setPassError(""); // Reset error on submit

    if (isLogin) {
      if (!email || !password) return;
    } else {
      if (!name || !email || !password || password !== confirmPassword) return;
    }
    
    setIsLoading(true);
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        if (!user.emailVerified) {
          setStatusModal({
            show: true,
            title: "Verification Required",
            message: "Your email is not verified. Please check your inbox and verify your email before logging in."
          });
          await auth.signOut();
          setIsLoading(false);
          return;
        }

        navigate("/LanguagePage");
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        await sendEmailVerification(userCredential.user);
        
        setStatusModal({
          show: true,
          title: "Account Created",
          message: "Account created successfully! A verification email has been sent. Please verify your email before logging in."
        });

        await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: userCredential.user.uid, name, email }),
        });

        await auth.signOut();
        setIsLogin(true);
        setPassword("");
      }
    } catch (error) {
      console.error("Auth Error:", error.code, error.message);
      if (error.code === "auth/wrong-password" || error.code === "auth/invalid-credential" || error.code === "auth/invalid-password") {
        setPassError("Invalid password");
      } else if (error.code === "auth/email-already-in-use") {
        setStatusModal({ show: true, title: "Error", message: "Account already exists!" });
      } else if (error.code === "auth/user-not-found") {
        setStatusModal({ show: true, title: "Error", message: "No user found with this email." });
      } else {
        setStatusModal({ show: true, title: "Auth Error", message: error.message });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: user.uid, name: user.displayName, email: user.email }),
      });

      const data = await response.json();

      if (data.success) {
        if (!data.isNewUser && !isLogin) {
          setStatusModal({
            show: true,
            title: "Existing Account",
            message: "Account already exists! Logging you into your existing profile."
          });
        } else if (data.isNewUser) {
          setStatusModal({
            show: true,
            title: "Welcome!",
            message: "Welcome! Your new account has been created with Google."
          });
        } else {
          // If already logged in normally, just go home
          navigate("/LanguagePage");
          return;
        }
        // If modal is shown, we navigate after OK is clicked (see below)
      } else {
        navigate("/LanguagePage");
      }
    } catch (error) {
      setStatusModal({ show: true, title: "Google Login Failed", message: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = isLogin 
    ? (email.trim() !== "" && password.trim() !== "")
    : (name.trim() !== "" && email.trim() !== "" && password.trim() !== "" && confirmPassword.trim() !== "" && password === confirmPassword);

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">🌾</div>
          <h1>{isLogin ? "Farmer Assistant" : "Create Account"}</h1>
          <p>{isLogin ? "Login to access your advisory dashboard" : "Join Farmer Assistant today"}</p>
        </div>
        
        <button className="google-btn" type="button" onClick={loginWithGoogle} disabled={isLoading}>
          <svg className="google-icon" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <div className="divider">OR</div>

        <form className="login-form" onSubmit={handleAuth}>
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input type="text" id="name" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input type="email" id="email" placeholder="farmer@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="••••••••"
                value={password}
                className={passError ? "input-error" : ""}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPassError("");
                }}
                style={{ paddingRight: '40px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--ink-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0'
                }}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
              {passError && <span className="error-text-inline">{passError}</span>}
            </div>
          </div>
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  id="confirmPassword" 
                  placeholder="••••••••" 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  style={{ paddingRight: '40px' }}
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--ink-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0'
                  }}
                >
                  {showConfirmPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>
          )}
          <button type="submit" className="login-btn" disabled={isLoading || !isFormValid}>
            {isLoading ? (isLogin ? "Signing in..." : "Creating Account...") : (isLogin ? "Sign In" : "Sign Up")}
          </button>
        </form>
        <div className="login-footer">
          <p>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button className="link-btn" type="button" onClick={() => { setIsLogin(!isLogin); setPassError(""); }} style={{ background: 'none', border: 'none', color: 'var(--accent)', padding: 0, font: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}>
              {isLogin ? "Sign Up" : "Log In"}
            </button>
          </p>
        </div>
      </div>

      {statusModal.show && (
        <div className="modal-overlay">
          <div className="status-modal-content">
            <h3>{statusModal.title}</h3>
            <p>{statusModal.message}</p>
            <button 
              onClick={() => {
                setStatusModal({ ...statusModal, show: false });
                if (statusModal.title === "Existing Account" || statusModal.title === "Welcome!") {
                  navigate("/LanguagePage");
                }
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
