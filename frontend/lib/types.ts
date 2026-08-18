export interface SiteSettings {
  id: number;
  pharmacyName: string;
  locationLabel: string;
  footerTagline: string;
  phone: string;
  email: string;
  addressLine: string;
  portalUrl: string;
  mapQueryFallback: string;
  showReviewBanner: boolean;
  reviewBannerText: string;
  stickyMobileBar: boolean;
  holidayNote: string;
  copyrightLine: string;
  phoneKnown: boolean;
  phoneLine: string;
  callHref: string;
  callLabel: string;
  callShort: string;
  callSub: string;
  emailLine: string;
  emailHref: string;
  addressDisplay: string;
  directionsHref: string;
  hasPortal: boolean;
}

export interface OpeningHour {
  id: number;
  days: string;
  time: string;
  sortOrder: number;
  isActive: boolean;
}

export interface NavItem {
  label: string;
  shortLabel: string;
  href: string;
}

export interface SiteBootstrap {
  settings: SiteSettings;
  hours: OpeningHour[];
  nav: NavItem[];
}

export interface ServiceDetail {
  id: number;
  text: string;
  sortOrder: number;
}

export interface Service {
  id: number;
  slug: string;
  name: string;
  tag: string;
  shortDescription: string;
  body: string;
  benefit: string;
  photoLabel: string;
  pendingNote: string | null;
  isCore: boolean;
  isActive: boolean;
  sortOrder: number;
  details: ServiceDetail[];
  detailTexts: string[];
  markColor: string;
  markRadius: string;
  markRotate: string;
}

export interface Faq {
  id: number;
  category: string;
  question: string;
  answer: string;
  pendingNote: string | null;
  isPublished: boolean;
  sortOrder: number;
}

export interface Resource {
  id: number;
  category: string;
  title: string;
  blurb: string;
  source: string;
  href: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export type ArticleStatus = 'draft' | 'in_review' | 'published';

export interface Article {
  id: number;
  category: string;
  title: string;
  blurb: string;
  body: string;
  status: ArticleStatus;
  statusNote: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  sortOrder: number;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  photoLabel: string;
  isConfirmed: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface ContactMethod {
  id: number;
  label: string;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
}

export type RefillStatus =
  | 'received'
  | 'in_review'
  | 'awaiting_prescriber'
  | 'ready'
  | 'completed'
  | 'cancelled';

export interface RefillRequest {
  id: number;
  reference: string;
  patientName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  prescription: string;
  notes: string;
  preferredContactMethod: string;
  status: RefillStatus;
  statusLabel?: string;
  statusNote: string;
  flaggedForPhi: boolean;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  allowedTransitions?: { value: RefillStatus; label: string }[];
}

export interface RefillSubmissionResult {
  reference: string;
  patientFirstName: string;
  preferredContactMethod: string;
  status: RefillStatus;
  submittedAt: string;
  duplicateOfReference?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface StatsOverview {
  refillRequests: {
    total: number;
    today: number;
    flagged: number;
    needsAttention: number;
    byStatus: Record<RefillStatus, number>;
  };
  content: Record<string, number>;
}
