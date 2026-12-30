export interface ArticleSummary {
  id: string;
  slug?: string;
  title: string;
  year: string;
  date: string;
  author: string;
  excerpt: string;
  category: string;
  tags?: string[];
  url: string;
  readTime: string;
  imageUrl?: string;
  coverImage?: string;
  href?: string;
}

export interface ArticleDetail extends ArticleSummary {
  proofreader?: string;
  illustrator?: string;
  references?: string[];
  footnotes?: string[];
  content?: string[];
  contentHtml?: string;
}

export type Article = ArticleDetail;
