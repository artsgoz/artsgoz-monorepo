import { useEffect, useState } from 'react';
import { cmsApi } from '../../../api/index.js';
import { BannerCarousel } from './BannerCarousel.js';
import type { BannerItem } from '../types.js';

const MOCK_BANNERS: BannerItem[] = [
  {
    id: 'banner-01',
    desktopImageUrl: '',
    mobileImageUrl: '',
    altText: 'MockImage 01',
    linkUrl: '#',
  },
  {
    id: 'banner-02',
    desktopImageUrl: '',
    mobileImageUrl: '',
    altText: 'MockImage 02',
    linkUrl: '#',
  },
  {
    id: 'banner-03',
    desktopImageUrl: '',
    mobileImageUrl: '',
    altText: 'MockImage 03',
    linkUrl: '#',
  },
];

export function HomeBanner() {
  const [banners, setBanners] = useState<BannerItem[]>(MOCK_BANNERS);

  useEffect(() => {
    let active = true;
    void cmsApi
      .getBanners()
      .then((res) => {
        if (!active || !Array.isArray(res.data) || res.data.length === 0) return;
        setBanners(
          res.data.map((item) => ({
            id: item.id,
            desktopImageUrl: item.desktopImageUrl || item.mobileImageUrl || '',
            mobileImageUrl: item.mobileImageUrl || item.desktopImageUrl || '',
            altText: item.title || 'Arts GOZ Banner',
            linkUrl: item.linkUrl || '#',
          })),
        );
      })
      .catch(() => {
        // Keep MOCK_BANNERS fallback when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="w-full h-full">
      <BannerCarousel banners={banners} autoPlayInterval={6000} />
    </section>
  );
}
