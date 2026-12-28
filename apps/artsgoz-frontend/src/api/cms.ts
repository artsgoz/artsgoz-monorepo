import { apiClient, handleApiError } from './client.js';
import type { ApiResponse } from './types.js';

export interface BannerApiItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tag: string;
  ctaLabel: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  linkUrl: string;
  order: number;
  isActive: boolean;
}

export interface CalendarEventApiItem {
  id: string;
  title: string;
  titleEn: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  location: string;
  tag: 'important' | 'activity' | 'academic' | 'meeting' | string;
  source: string;
  isActive: boolean;
}

export interface AboutDownloadApiItem {
  id: string;
  name: string;
  desc: string;
  format: string;
  url: string;
}

export interface AboutConfigApiItem {
  academicYear: string;
  title: string;
  description: string;
  visionPoints: string[];
  policyPoints: string[];
  disbursementImageUrl: string;
  downloads: AboutDownloadApiItem[];
}

export const getBanners = async (): Promise<ApiResponse<BannerApiItem[]>> => {
  try {
    const res = await apiClient.get<ApiResponse<BannerApiItem[]>>('/banners');
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getEvents = async (params?: {
  from?: string;
  to?: string;
  tag?: string;
}): Promise<ApiResponse<CalendarEventApiItem[]>> => {
  try {
    const res = await apiClient.get<ApiResponse<CalendarEventApiItem[]>>(
      '/events',
      { params },
    );
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getAboutConfig = async (): Promise<
  ApiResponse<AboutConfigApiItem>
> => {
  try {
    const res = await apiClient.get<ApiResponse<AboutConfigApiItem>>('/about');
    return res.data;
  } catch (error) {
    return handleApiError(error);
  }
};
