export type CityId = "porto" | "lisbon";

export type CityFilter = "all" | CityId;

export type CategoryId =
  | "concerts"
  | "electronic"
  | "festivals"
  | "arts"
  | "markets"
  | "talks";

export type FilterCategory = "all" | "saved" | CategoryId;

export type TimeWindow = "all" | "tonight" | "weekend" | "week" | "festivals";

export type ViewMode = "brief" | "reels";

export type ReelsDeckMode = "all" | "topPicks" | "tonightWeekend" | "saved";

export type Locale = "en" | "pt";

export type SourceRunStatus = "ok" | "skipped_no_key" | "rate_limited" | "error";

export interface SourceStatus {
  id: string;
  name: string;
  kind: "open" | "keyed";
  cities: CityId[];
  status: SourceRunStatus;
  count: number;
  envVar?: string;
  note?: string;
}

export interface EventItem {
  id: string;
  city: CityId;
  category: CategoryId;
  title: string;
  summary: string;
  venue: string;
  neighborhood?: string;
  startAt: string;
  endAt?: string;
  price?: string;
  isFree?: boolean;
  image?: string;
  source: string;
  sourceId: string;
  alsoOn?: string[];
  url: string;
  featured: boolean;
  manual: boolean;
}

export interface EventEdition {
  date: string;
  edition: number;
  generatedAt: string;
  leadId: string;
  cities: CityId[];
  sources: SourceStatus[];
  events: EventItem[];
}

export interface ArchiveSummary {
  date: string;
  edition: number;
  leadTitle: string;
  eventCount: number;
  portoCount: number;
  lisbonCount: number;
  categories: CategoryId[];
}

export interface ArchiveIndex {
  siteTitle: string;
  updatedAt: string;
  latestDate: string | null;
  issues: ArchiveSummary[];
}

export interface CategoryMeta {
  id: CategoryId;
  color: string;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  concerts: { id: "concerts", color: "var(--cat-concerts)" },
  electronic: { id: "electronic", color: "var(--cat-electronic)" },
  festivals: { id: "festivals", color: "var(--cat-festivals)" },
  arts: { id: "arts", color: "var(--cat-arts)" },
  markets: { id: "markets", color: "var(--cat-markets)" },
  talks: { id: "talks", color: "var(--cat-talks)" }
};

export const CATEGORY_ORDER: CategoryId[] = [
  "concerts",
  "electronic",
  "festivals",
  "arts",
  "markets",
  "talks"
];
