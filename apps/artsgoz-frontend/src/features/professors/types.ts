// Professor feature types (aligned with live professorApi + Excel fields)
export interface Professor {
  id: string;
  abbreviation: string;
  nameTh: string;
  nameEn: string;
  department: string;
  email?: string;
  status?: string;
  location?: string;
  achievements?: string[];
  qualifications?: string[];
  courses?: string[];
}
