export type Lang = 'fa' | 'en'
export type Theme = 'dark' | 'light'
export type HtmlMode = 'template' | 'custom' | 'upload'
export type BgMode = 'theme' | 'preset' | 'upload' | 'animation'
export type TemplateId =
  | 'brutalist-grid'
  | 'resume-minimal'
  | 'editorial-split'
  | 'cyber-terminal'
  | 'bauhaus-pop'
  | 'acid-brutal'
  | 'sakura-blossom'
  | 'emerald-studio'
  | 'sunset-synth'
  | 'banana-pop'
  | 'royal-crimson'
  | 'amethyst-velvet'

export type LinkPlatform =
  | 'github'
  | 'linkedin'
  | 'telegram'
  | 'twitter'
  | 'instagram'
  | 'youtube'
  | 'dribbble'
  | 'website'
  | 'email'

export interface User {
  id: string
  username: string
}

export interface SocialLink {
  id: string
  platform: LinkPlatform
  label: string
  url: string
}

export interface CustomSection {
  id: string
  header: string
  content_html: string
}

export interface Portfolio {
  id: string
  user_id: string
  username: string
  portfolio_name: string
  is_primary: boolean
  full_name: string
  title: string
  bio: string
  phone: string
  email: string
  location: string
  links: SocialLink[]
  sections: CustomSection[]
  is_public: boolean
  open_to_job: boolean
  html_mode: HtmlMode
  template_id: TemplateId
  custom_html: string
  bg_mode: BgMode
  bg_preset: string
  bg_animation: string
  bg_color: string
  has_bg_image: boolean
  background_url: string | null
  has_uploaded_html: boolean
  has_avatar: boolean
  has_resume: boolean
  resume_filename: string
  views: number
  portfolio_url: string
  resume_url: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface PortfolioUpdatePayload {
  portfolio_name: string
  full_name: string
  title: string
  bio: string
  phone: string
  email: string
  location: string
  links: SocialLink[]
  sections: CustomSection[]
  is_public: boolean
  open_to_job: boolean
  html_mode: HtmlMode
  template_id: TemplateId
  custom_html: string
  bg_mode: BgMode
  bg_preset: string
  bg_animation: string
  bg_color: string
}

export interface PanelOverviewResponse {
  user: User
  total_count: number
  public_count: number
  total_views: number
  portfolios: Portfolio[]
}

export interface BgPresetMeta {
  id: string
  name_fa: string
  name_en: string
  data_uri: string
}

export interface BgAnimationMeta {
  id: string
  name_fa: string
  name_en: string
  description_fa: string
  description_en: string
  default_color: string
}

export interface PublicPortfolioCard {
  portfolio_id: string
  user_id: string
  username: string
  portfolio_name: string
  full_name: string
  title: string
  bio: string
  location: string
  links: SocialLink[]
  open_to_job: boolean
  views: number
  monthly_views: number
  has_avatar: boolean
  has_resume: boolean
  avatar_url: string | null
  portfolio_url: string
  resume_url: string | null
  updated_at: string
}

export interface DiscoverResponse {
  total_portfolios: number
  public_portfolios: number
  open_to_job_count: number
  most_visited: PublicPortfolioCard[]
  open_to_job: PublicPortfolioCard[]
  recently_added: PublicPortfolioCard[]
  search_results: PublicPortfolioCard[]
}

export interface HtmlTemplateMeta {
  id: TemplateId
  name_fa: string
  name_en: string
  description_fa: string
  description_en: string
  html: string
}

export interface AiAssistPayload {
  mode: 'text' | 'code'
  action: string
  prompt?: string
  current_content?: string
  section_header?: string
  language?: Lang
  profile_context?: Record<string, string>
}

export interface AiAssistResponse {
  result: string
  suggested_header: string
  model_used: string
}
