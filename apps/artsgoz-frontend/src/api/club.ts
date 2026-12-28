import { apiClient, handleApiError } from './client.js';
import type { ApiResponse, ClubApiItem, ListClubsParams } from './types.js';

export const getClubs = async (
  params?: ListClubsParams,
): Promise<ApiResponse<ClubApiItem[]>> => {
  try {
    const res = await apiClient.get<ApiResponse<ClubApiItem[]>>('/clubs', {
      params,
    });
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getClubById = async (
  idOrSlug: string,
): Promise<ApiResponse<ClubApiItem>> => {
  try {
    const res = await apiClient.get<ApiResponse<ClubApiItem>>(
      `/clubs/${idOrSlug}`,
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};
