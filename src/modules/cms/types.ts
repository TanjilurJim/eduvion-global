export interface BrandingSettings {
  siteName: string;
  tagline: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  loaderUrl: string;
  loaderEnabled: boolean;
}

export interface HeaderCtaSettings {
  label: string;
  url: string;
  isVisible: boolean;
}

export interface OfficeContactSettings {
  officeName: string;
  addressLines: string[];
  hotlineDisplay: string;
  hotlineHref: string;
  whatsappNumber: string;
  email: string;
  websiteDisplay: string;
  websiteHref: string;
  facebookLabel: string;
  facebookHref: string;
  instagramLabel: string;
  instagramHref: string;
}

export interface FooterSettings {
  ctaEyebrow: string;
  ctaHeading: string;
  ctaButtonLabel: string;
  newsletterHeading: string;
  newsletterDescription: string;
}

export interface NavItemNode {
  id: string;
  location: string;
  parentId: string | null;
  pageId: string | null;
  label: string;
  url: string;
  menuType: "link" | "dropdown" | "mega_destinations";
  imageUrl: string | null;
  city: string | null;
  sortOrder: number;
  isVisible: boolean;
  openInNewTab: boolean;
  children: NavItemNode[];
}

export interface HeroSlideDTO {
  id: string;
  country: string;
  city: string;
  imageUrl: string;
  altText: string;
  routePath: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface CmsPageDTO {
  id: string;
  title: string;
  slug: string;
  url: string;
  description: string;
  isSystem: boolean;
  isVisible: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SiteSectionDTO {
  id: string;
  pageKey: string;
  sectionKey: string;
  title: string;
  description: string;
  content: Record<string, unknown>;
  sortOrder: number;
  isVisible: boolean;
  updatedByName?: string | null;
  updatedAt?: string;
}

export interface MediaAssetDTO {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  altText: string;
  url: string;
  uploadedByName: string | null;
  createdAt: string;
}

export interface ArchiveEntryDTO {
  id: string;
  entityType: string;
  entityId: string | null;
  entityKey: string;
  label: string;
  action: string;
  snapshot: Record<string, unknown>;
  archivedByName: string | null;
  createdAt: string;
}

export interface HeroCopyContent {
  eyebrow: string;
  headlineTop: string;
  headlineEmphasis: string;
  summary: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  pickerHeading: string;
}

export interface FaqSectionContent {
  eyebrow: string;
  heading: string;
  items: Array<{ question: string; answer: string }>;
}

export interface ProcessSectionContent {
  eyebrow: string;
  heading: string;
  steps: Array<{ title: string; description: string; image: string }>;
}

export interface WhyEduvionContent {
  eyebrow: string;
  heading: string;
  headingEmphasis: string;
  intro: string;
  reasons: Array<{ title: string; description: string }>;
}

export interface ScholarshipsContent {
  eyebrow: string;
  heading: string;
  headingEmphasis: string;
  description: string;
  ctaLabel: string;
  checklistTitle: string;
  checklist: string[];
}

export interface CoursesContent {
  eyebrow: string;
  heading: string;
  headingEmphasis: string;
  fields: Array<{
    title: string;
    question: string;
    subjects: string[];
    color: string;
  }>;
}

export interface PageBannerContent {
  label: string;
  titlePrefix: string;
  titleEmphasis: string;
  titleSuffix: string;
  description: string;
  imageUrl: string;
  href: string;
  linkLabel: string;
}

export interface FeaturedUniversitiesContent {
  heading: string;
  items: Array<{
    name: string;
    logoUrl: string;
    url?: string;
    country?: string;
  }>;
}

export interface PublicSiteData {
  branding: BrandingSettings;
  headerCta: HeaderCtaSettings;
  officeContact: OfficeContactSettings;
  footer: FooterSettings;
  navigation: NavItemNode[];
  heroSlides: HeroSlideDTO[];
  heroCopy: HeroCopyContent;
  featuredUniversities: FeaturedUniversitiesContent;
  whyEduvion: WhyEduvionContent;
  courses: CoursesContent;
  scholarships: ScholarshipsContent;
  process: ProcessSectionContent;
  faq: FaqSectionContent;
  pageFaqs: Record<string, FaqSectionContent>;
  pageSectionMeta: Array<{
    pageKey: string;
    sectionKey: string;
    sortOrder: number;
    isVisible: boolean;
  }>;
  pageBanners: Record<string, PageBannerContent>;
}
