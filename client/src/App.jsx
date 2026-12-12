import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Navbar      from './components/layout/Navbar.jsx';
import Footer      from './components/layout/Footer.jsx';
import HomePage    from './pages/HomePage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import AboutPage   from './pages/AboutPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/"         element={<HomePage />} />
              <Route path="/compare"  element={<ComparePage />} />
              <Route path="/history"  element={<HistoryPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/about"    element={<AboutPage />} />
              <Route path="*"         element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
