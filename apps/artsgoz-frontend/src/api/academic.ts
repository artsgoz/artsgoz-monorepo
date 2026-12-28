import {
  apiClient,
  getAuthHeadersWithCurrentFirebaseUser,
  handleApiError,
} from './client.js';
import type {
  AddCustomSubjectPayload,
  ApiResponse,
  CurriculumItem,
  StudentAcademicProfileItem,
  TrackedCourseItem,
  TrackingOverviewData,
  UpsertStudentCoursePayload,
} from './types.js';

export const getCurricula = async (params?: {
  department_id?: string;
  program_type?: string;
  track_type?: string;
  active_year?: string;
}): Promise<ApiResponse<CurriculumItem[]>> => {
  try {
    const res = await apiClient.get<ApiResponse<CurriculumItem[]>>(
      '/curricula',
      { params },
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getCurriculumById = async (
  id: string,
): Promise<ApiResponse<CurriculumItem>> => {
  try {
    const res = await apiClient.get<ApiResponse<CurriculumItem>>(
      `/curricula/${id}`,
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getCreditTrackingProfile = async (): Promise<
  ApiResponse<StudentAcademicProfileItem>
> => {
  try {
    const res = await apiClient.get<ApiResponse<StudentAcademicProfileItem>>(
      '/credit-tracking/profile',
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateCreditTrackingProfile = async (data: {
  curriculum_id?: string | null;
  minor_department_id?: string | null;
}): Promise<ApiResponse<StudentAcademicProfileItem>> => {
  try {
    const res = await apiClient.put<ApiResponse<StudentAcademicProfileItem>>(
      '/credit-tracking/profile',
      data,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getCreditTrackingSubjects = async (
  curriculumId?: string,
): Promise<ApiResponse<TrackingOverviewData>> => {
  try {
    const authConfig = await getAuthHeadersWithCurrentFirebaseUser();
    const res = await apiClient.get<ApiResponse<TrackingOverviewData>>(
      '/credit-tracking/subjects',
      {
        ...authConfig,
        params: curriculumId ? { curriculum_id: curriculumId } : undefined,
      },
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const upsertStudentCourse = async (
  courseId: string,
  data: UpsertStudentCoursePayload,
): Promise<ApiResponse<unknown>> => {
  try {
    const res = await apiClient.put<ApiResponse<unknown>>(
      `/credit-tracking/subjects/${courseId}`,
      data,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const addCustomSubject = async (
  data: AddCustomSubjectPayload,
): Promise<ApiResponse<TrackedCourseItem>> => {
  try {
    const res = await apiClient.post<ApiResponse<TrackedCourseItem>>(
      '/credit-tracking/subjects/custom',
      data,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteCustomSubject = async (
  courseId: string,
): Promise<ApiResponse<unknown>> => {
  try {
    const res = await apiClient.delete<ApiResponse<unknown>>(
      `/credit-tracking/subjects/custom/${courseId}`,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};
