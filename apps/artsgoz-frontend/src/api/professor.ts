import {
  apiClient,
  getAuthHeadersWithCurrentFirebaseUser,
  handleApiError,
} from './client.js';
import type {
  ApiResponse,
  DepartmentItem,
  ListProfessorsParams,
  ProfessorFiltersData,
  ProfessorItem,
} from './types.js';

export const getDepartments = async (): Promise<
  ApiResponse<DepartmentItem[]>
> => {
  try {
    const res = await apiClient.get<ApiResponse<DepartmentItem[]>>(
      '/departments',
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getProfessorFilters = async (): Promise<
  ApiResponse<ProfessorFiltersData>
> => {
  try {
    const res = await apiClient.get<ApiResponse<ProfessorFiltersData>>(
      '/professors/filters',
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getProfessors = async (
  params?: ListProfessorsParams,
): Promise<ApiResponse<ProfessorItem[]>> => {
  try {
    const res = await apiClient.get<ApiResponse<ProfessorItem[]>>(
      '/professors',
      { params },
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getProfessorById = async (
  id: string,
): Promise<ApiResponse<ProfessorItem>> => {
  try {
    const res = await apiClient.get<ApiResponse<ProfessorItem>>(
      `/professors/${id}`,
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createProfessor = async (
  data: Partial<ProfessorItem>,
): Promise<ApiResponse<ProfessorItem>> => {
  try {
    const res = await apiClient.post<ApiResponse<ProfessorItem>>(
      '/admin/professors',
      data,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};
