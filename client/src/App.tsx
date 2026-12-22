import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { AnnouncerProvider } from './components/ui/LiveRegion';
import { GuideProvider } from './features/guide/GuideContext';
import { ReferenceDataProvider } from './lib/ReferenceData';
import { LandingPage } from './pages/LandingPage';

// The landing page is eager; other pages load on demand.
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const CategoryPage = lazy(() => import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage })));
const DirectoryPage = lazy(() => import('./pages/DirectoryPage').then((m) => ({ default: m.DirectoryPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const NotSurePage = lazy(() => import('./pages/NotSurePage').then((m) => ({ default: m.NotSurePage })));
const QuestionnairePage = lazy(() => import('./pages/QuestionnairePage').then((m) => ({ default: m.QuestionnairePage })));
const RecommendationsPage = lazy(() => import('./pages/RecommendationsPage').then((m) => ({ default: m.RecommendationsPage })));
const RequestPage = lazy(() => import('./pages/RequestPage').then((m) => ({ default: m.RequestPage })));

export function App() {
  return (
    <BrowserRouter>
      <AnnouncerProvider>
        <ReferenceDataProvider>
          <GuideProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<LandingPage />} />
                <Route path="find-help" element={<CategoryPage />} />
                <Route path="find-help/not-sure" element={<NotSurePage />} />
                <Route path="find-help/:category" element={<QuestionnairePage />} />
                <Route path="find-help/:category/contacts" element={<RecommendationsPage />} />
                <Route path="find-help/:category/request" element={<RequestPage />} />
                <Route path="directory" element={<DirectoryPage />} />
                <Route path="faq" element={<FaqPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </GuideProvider>
        </ReferenceDataProvider>
      </AnnouncerProvider>
    </BrowserRouter>
  );
}
