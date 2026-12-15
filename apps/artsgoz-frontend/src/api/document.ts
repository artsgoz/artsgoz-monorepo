import {
  apiClient,
  getAuthHeadersWithCurrentFirebaseUser,
  handleApiError,
} from './client.js';
import type {
  ApiResponse,
  DocumentApiItem,
  ListDocumentsParams,
} from './types.js';

export const getDocuments = async (
  params?: ListDocumentsParams,
): Promise<ApiResponse<DocumentApiItem[]>> => {
  try {
    const authConfig = await getAuthHeadersWithCurrentFirebaseUser();
    const res = await apiClient.get<ApiResponse<DocumentApiItem[]>>(
      '/documents',
      { ...authConfig, params },
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getDocumentById = async (
  id: string,
): Promise<ApiResponse<DocumentApiItem>> => {
  try {
    const res = await apiClient.get<ApiResponse<DocumentApiItem>>(
      `/documents/${id}`,
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getBookmarkedDocuments = async (): Promise<
  ApiResponse<DocumentApiItem[]>
> => {
  try {
    const res = await apiClient.get<ApiResponse<DocumentApiItem[]>>(
      '/documents/bookmarks',
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const addDocumentBookmark = async (
  id: string,
): Promise<ApiResponse<unknown>> => {
  try {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/documents/${id}/bookmark`,
      {},
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const removeDocumentBookmark = async (
  id: string,
): Promise<ApiResponse<unknown>> => {
  try {
    const res = await apiClient.delete<ApiResponse<unknown>>(
      `/documents/${id}/bookmark`,
      await getAuthHeadersWithCurrentFirebaseUser(),
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};
