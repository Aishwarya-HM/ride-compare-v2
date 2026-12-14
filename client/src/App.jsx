import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Navbar      from './components/layout/Navbar.jsx';
import Footer      from './components/layout/Footer.jsx';
import CommandPalette from './components/compare/CommandPalette.jsx';
import HomePage    from './pages/HomePage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import AboutPage   from './pages/AboutPage.jsx';
import MethodologyPage from './pages/MethodologyPage.jsx';
import { TermsPage, PrivacyPage, DisclaimerPage } from './pages/LegalPages.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  const [palOpen, setPalOpen] = useState(false);
  const [palQ,    setPalQ]    = useState('');

  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="page-wrapper">
          <Navbar onPaletteOpen={() => setPalOpen(true)}/>
          <main style={{ flex:1 }}>
            <Routes>
              <Route path="/"            element={<HomePage />} />
              <Route path="/compare"     element={<ComparePage />} />
              <Route path="/history"     element={<HistoryPage />} />
              <Route path="/insights"    element={<InsightsPage />} />
              <Route path="/about"       element={<AboutPage />} />
              <Route path="/methodology" element={<MethodologyPage />} />
              <Route path="/terms"       element={<TermsPage />} />
              <Route path="/privacy"     element={<PrivacyPage />} />
              <Route path="/disclaimer"  element={<DisclaimerPage />} />
              <Route path="*"            element={<NotFoundPage />} />
            </Routes>
          </main>
          <Routes>
            <Route path="/compare" element={null}/>
            <Route path="*" element={<Footer/>}/>
          </Routes>
        </div>

        {/* Global command palette */}
        <CommandPalette open={palOpen} onClose={()=>{setPalOpen(false);setPalQ('');}}
          onAction={()=>{}} query={palQ} setQuery={setPalQ}/>
      </BrowserRouter>
    </ThemeProvider>
  );
}
