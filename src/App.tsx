import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { TransitionProvider } from './context/TransitionContext';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { HomePage } from './pages/HomePage';
import { InquirePage } from './pages/InquirePage';
import { WorkArchivePage } from './pages/WorkArchivePage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <TransitionProvider>
        <div className="rails" aria-hidden="true" />
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkArchivePage />} />
          <Route path="/work/:slug" element={<CaseStudyPage />} />
          <Route path="/inquire" element={<InquirePage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </TransitionProvider>
    </BrowserRouter>
  );
};

export default App;
