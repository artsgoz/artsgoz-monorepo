import { PROFESSORS_DATA } from './data/professorsData.js';

export { PROFESSORS_DATA };

export const ALL_DEPARTMENTS_VALUE = '__all__';

export const DEPARTMENT_OPTIONS: string[] = [
  ALL_DEPARTMENTS_VALUE,
  ...Array.from(new Set(PROFESSORS_DATA.map((p) => p.department))),
];

export const PROFESSORS_PER_PAGE = 15;
