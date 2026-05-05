import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import LanguagePage from "./pages/LanguagePage";
import { LanguageProvider } from "./lib/LanguageContext";

function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "GOOGLE_CLIENT_ID_PLACEHOLDER";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <LanguageProvider>
        <Router>
          <Routes>
            <Route path="/HomePage" element={<HomePage />} />
            <Route path="/LanguagePage" element={<LanguagePage />} />
            <Route path="/" element={<AuthPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </LanguageProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
