from typing import List, Literal, Optional
from pydantic import BaseModel, Field


HtmlMode = Literal["template", "custom", "upload"]
BgMode = Literal["theme", "preset", "upload", "animation"]
TemplateId = Literal[
    "brutalist-grid",
    "resume-minimal",
    "editorial-split",
    "cyber-terminal",
    "bauhaus-pop",
    "acid-brutal",
    "sakura-blossom",
    "emerald-studio",
    "sunset-synth",
    "banana-pop",
    "royal-crimson",
    "amethyst-velvet",
]
LinkPlatform = Literal[
    "github",
    "linkedin",
    "telegram",
    "twitter",
    "instagram",
    "youtube",
    "dribbble",
    "website",
    "email",
]


class AuthRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=40)
    password: str = Field(..., min_length=3, max_length=128)


class UserResponse(BaseModel):
    id: str
    username: str


class SocialLink(BaseModel):
    id: str
    platform: LinkPlatform = "website"
    label: str = ""
    url: str = ""


class CustomSection(BaseModel):
    id: str
    header: str = ""
    content_html: str = ""


class PortfolioUpdate(BaseModel):
    full_name: str = ""
    title: str = ""
    bio: str = ""
    phone: str = ""
    email: str = ""
    location: str = ""
    links: List[SocialLink] = []
    sections: List[CustomSection] = []
    is_public: bool = True
    open_to_job: bool = False
    html_mode: HtmlMode = "template"
    template_id: TemplateId = "brutalist-grid"
    custom_html: str = ""
    bg_mode: BgMode = "theme"
    bg_preset: str = "geometric-horizon"
    bg_animation: str = "stars"
    bg_color: str = ""


class PortfolioResponse(BaseModel):
    user_id: str
    username: str
    full_name: str
    title: str
    bio: str
    phone: str
    email: str
    location: str
    links: List[SocialLink]
    sections: List[CustomSection]
    is_public: bool
    open_to_job: bool
    html_mode: HtmlMode
    template_id: TemplateId
    custom_html: str
    bg_mode: BgMode
    bg_preset: str
    bg_animation: str
    bg_color: str
    has_bg_image: bool
    background_url: Optional[str]
    has_uploaded_html: bool
    has_avatar: bool
    has_resume: bool
    resume_filename: str
    views: int
    portfolio_url: str
    resume_url: Optional[str]
    avatar_url: Optional[str]
    created_at: str
    updated_at: str


class PublicPortfolioCard(BaseModel):
    user_id: str
    username: str
    full_name: str
    title: str
    bio: str
    location: str
    links: List[SocialLink]
    open_to_job: bool
    views: int
    monthly_views: int = 0
    has_avatar: bool
    has_resume: bool
    avatar_url: Optional[str]
    portfolio_url: str
    resume_url: Optional[str]
    updated_at: str


class DiscoverResponse(BaseModel):
    total_portfolios: int = 0
    public_portfolios: int = 0
    open_to_job_count: int = 0
    most_visited: List[PublicPortfolioCard]
    open_to_job: List[PublicPortfolioCard]
    recently_added: List[PublicPortfolioCard]
    search_results: List[PublicPortfolioCard]
