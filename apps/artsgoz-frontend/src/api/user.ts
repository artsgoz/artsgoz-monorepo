import {
  apiClient,
  getAuthHeaders,
  getAuthHeadersWithCurrentFirebaseUser,
  handleApiError,
} from './client.js';
import type {
  AdminDashboardResponse,
  ApiResponse,
  LoginRequest,
  LoginResponse,
  MeResponse,
  PDPAStatus,
  RegisterRequest,
  UpdateProfileInput,
  UpdateUserRoleRequest,
  User,
} from './types.js';

export const register = async (
  data: RegisterRequest,
): Promise<LoginResponse> => {
  try {
    const res = await apiClient.post<LoginResponse>('/auth/register', data);
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  try {
    const res = await apiClient.post<LoginResponse>('/auth/login', data);
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getMe = async (token: string): Promise<MeResponse> => {
  try {
    const res = await apiClient.get<MeResponse>('/me', getAuthHeaders(token));
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getPdpaStatus = async (): Promise<ApiResponse<PDPAStatus>> => {
  try {
    const res = await apiClient.get<ApiResponse<PDPAStatus>>(
      '/user/pdpa',
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const recordPdpa = async (
  agreed: boolean,
  version = '1.0',
): Promise<ApiResponse<PDPAStatus>> => {
  try {
    const res = await apiClient.post<ApiResponse<PDPAStatus>>(
      '/user/pdpa',
      { agreed, version },
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateMyProfile = async (
  data: UpdateProfileInput,
): Promise<MeResponse> => {
  try {
    const res = await apiClient.put<MeResponse>(
      '/user/me',
      data,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getAdminDashboard = async (
  token: string,
): Promise<AdminDashboardResponse> => {
  try {
    const res = await apiClient.get<AdminDashboardResponse>(
      '/admin/dashboard',
      getAuthHeaders(token),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getAdminUsers = async (token: string): Promise<User[]> => {
  try {
    const res = await apiClient.get<{ data: User[] }>(
      '/admin/users',
      getAuthHeaders(token),
    );
    return res.data.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateUserRole = async (
  uid: string,
  role: string,
  token: string,
): Promise<{ message: string }> => {
  try {
    const reqBody: UpdateUserRoleRequest = { role };
    const res = await apiClient.put<{ message: string }>(
      `/admin/users/${uid}/role`,
      reqBody,
      getAuthHeaders(token),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};
