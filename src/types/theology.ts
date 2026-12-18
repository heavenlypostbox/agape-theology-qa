export type CategoryId =
  | "prolegomena"
  | "theology-proper"
  | "christology"
  | "pneumatology"
  | "anthropology"
  | "soteriology"
  | "ecclesiology"
  | "eschatology";

export type SourceType = "youtube" | "blog";

export interface TheologyCategory {
  id: CategoryId;
  order: number;
  nameKo: string;
  nameEn: string;
  description: string;
}

export interface ContentSource {
  type: SourceType;
  year: number;
  series: string;
  title: string;
  url: string;
  videoId?: string;
}

export interface SubQuote {
  text: string;
  author: string;
  note?: string;
}

export interface TheologyQaItem {
  id: string;
  categoryId: CategoryId;
  /** 대분류 한글명 (자동화 파이프라인 메타데이터) */
  category: string;
  question: string;
  summary: string;
  answerParagraphs: string[];
  scriptures: string[];
  keywords: string[];
  subQuote?: SubQuote;
  sources: ContentSource[];
  /** 대표 출처 메타데이터 (자동 병합/조회용) */
  sourceTitle: string;
  sourceUrl: string;
  publishedAt: string;
  /** 아카이브에 최초 추가된 ISO 시각 (신규 추가됨 New 배지 판별 기준) */
  addedAt: string;
  updatedAt: string;
  /** 카테고리 판별이 애매하거나 신규 주제일 때 true */
  needsReview?: boolean;
  reviewReason?: string;
}

export interface AgapeTheologyArchive {
  meta: {
    title: string;
    subtitle: string;
    channelName: string;
    /** 아카이브 시작 연도 (이 연도 이후 2027, 2028... 계속 누적 수집) */
    archiveStartYear: number;
    fallbackMessage: string;
    suggestedKeywords: string[];
    sourcePolicyNote: string;
    lastUpdated: string;
    /** 마지막 자동/수동 동기화 ISO 8601 시각 (UTC 또는 KST 오프셋 포함) */
    lastSyncedAt: string;
    /** 추가 후 며칠간 '신규 추가됨(New)' 배지를 표시할지 */
    newBadgeDays: number;
  };
  categories: TheologyCategory[];
  items: TheologyQaItem[];
}
