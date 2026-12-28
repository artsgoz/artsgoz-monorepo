import type { RouteObject } from 'react-router';
import { PATHS } from '../paths';
import CurriculumPage from './pages/CurriculumPage';
import MajorDetailPage from './pages/MajorDetailPage';

export const curriculumRoutes: RouteObject[] = [
  {
    path: PATHS.CURRICULUM,
    element: <CurriculumPage />,
  },
  {
    path: `${PATHS.CURRICULUM}/:majorId`,
    element: <MajorDetailPage />,
  },
];
