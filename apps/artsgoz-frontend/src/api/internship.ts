import {
  apiClient,
  getAuthHeadersWithCurrentFirebaseUser,
  handleApiError,
} from './client.js';
import type {
  ApiResponse,
  CreateReviewPayload,
  InternshipItem,
  ListInternshipsParams,
  Review,
} from './types.js';

export const getInternships = async (
  params?: ListInternshipsParams,
): Promise<ApiResponse<InternshipItem[]>> => {
  try {
    const authConfig = await getAuthHeadersWithCurrentFirebaseUser();
    const res = await apiClient.get<ApiResponse<InternshipItem[]>>(
      '/internships',
      { ...authConfig, params },
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getInternshipById = async (
  id: string,
): Promise<ApiResponse<InternshipItem>> => {
  try {
    const res = await apiClient.get<ApiResponse<InternshipItem>>(
      `/internships/${id}`,
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getBookmarkedInternships = async (): Promise<
  ApiResponse<InternshipItem[]>
> => {
  try {
    const res = await apiClient.get<ApiResponse<InternshipItem[]>>(
      '/internships/bookmarks',
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const addInternshipBookmark = async (
  id: string,
): Promise<ApiResponse<unknown>> => {
  try {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/internships/${id}/bookmark`,
      {},
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const removeInternshipBookmark = async (
  id: string,
): Promise<ApiResponse<unknown>> => {
  try {
    const res = await apiClient.delete<ApiResponse<unknown>>(
      `/internships/${id}/bookmark`,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getPublicReviews = async (
  params?: ListInternshipsParams,
): Promise<ApiResponse<Review[]>> => {
  try {
    const res = await apiClient.get<ApiResponse<Review[]>>('/reviews', {
      params,
    });
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createReview = async (
  data: CreateReviewPayload,
): Promise<ApiResponse<{ id: string; review: Review }>> => {
  try {
    const res = await apiClient.post<
      ApiResponse<{ id: string; review: Review }>
    >('/reviews', data, await getAuthHeadersWithCurrentFirebaseUser());
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};
