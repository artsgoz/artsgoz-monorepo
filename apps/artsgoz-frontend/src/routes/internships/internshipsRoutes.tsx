import type { RouteObject } from 'react-router';
import { PATHS } from '../paths.js';
import InternshipsPage from './pages/InternshipsPage.js';
import CurrentlyOpenPage from './pages/CurrentlyOpenPage.js';
import InternshipReviewPage from './pages/InternshipReviewPage.js';
import InternshipDetailPage from './pages/InternshipDetailPage.js';

export const internshipsRoutes: RouteObject[] = [
  {
    path: PATHS.INTERNSHIPS,
    element: <InternshipsPage />,
  },
  {
    path: PATHS.INTERNSHIPS_OPEN,
    element: <CurrentlyOpenPage />,
  },
  {
    path: PATHS.INTERNSHIPS_REVIEW,
    element: <InternshipReviewPage />,
  },
  {
    path: PATHS.INTERNSHIPS_DETAIL,
    element: <InternshipDetailPage />,
  },
];
