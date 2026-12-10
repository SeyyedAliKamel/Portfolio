import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Bot,
  Briefcase,
  ChevronLeft,
  Code2,
  Compass,
  Database,
  FileDown,
  FileText,
  Globe,
  Grid,
  ImageDown,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  Minimize2,
  Palette,
  Presentation,
  Printer,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wand2,
} from 'lucide-react'
import { api } from '../api/client'
import type { DiscoverResponse } from '../types'

interface PresentationPageProps {
  onNavigate: (page: 'home' | 'discover' | 'auth' | 'panel' | 'dashboard' | 'presentation') => void
}

interface SlideDef {
  id: string
  badge: string
  title: string
  subtitle: string
  render: () => React.ReactNode
}

function toPersianDigits(val: number | string): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return String(val).replace(/\d/g, (d) => map[Number(d)])
}

export function PresentationPage({ onNavigate }: PresentationPageProps) {
  const [current, setCurrent] = useState(0)
  const [gridView, setGridView] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [stats, setStats] = useState<DiscoverResponse | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    api
      .discover('', false)
      .then((res) => setStats(res))
      .catch(() => {
        // optional live stats
      })
  }, [])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const themeSwatches = [
    { name: 'بروتالیست شب', bg: '#0b0b0d', fg: '#ffffff', accent: '#d4d4d8' },
    { name: 'شکوفه گیلاس', bg: '#fff5f7', fg: '#4a154b', accent: '#f472b6' },
    { name: 'سایبر ترمینال', bg: '#020617', fg: '#38bdf8', accent: '#22d3ee' },
    { name: 'موزی شاد', bg: '#fef08a', fg: '#422006', accent: '#f59e0b' },
    { name: 'سلطنتی قرمز و طلایی', bg: '#18181b', fg: '#fef2f2', accent: '#d97706' },
    { name: 'آمیتیست مخملی', bg: '#1e1033', fg: '#f3e8ff', accent: '#a855f7' },
  ]

  const animItems = [
    'ستاره‌های چشمک‌زن',
    'شفق قطبی مشکی',
    'درخشش رنگی',
    'شبکه مولکول‌ها',
    'شکوفه‌های معلق',
    'کدنویسی ماتریکسی',
    'بارش ایموجی‌ها',
    'لوگوی جهنده DVD',
    'هاله نئونی',
  ]

  const slides: SlideDef[] = [
    {
      id: 'cover',
      badge: 'معرفی پروژه',
      title: 'پلتفرم جامع ساخت و میزبانی پورتفولیو',
      subtitle:
        'ساخت سریع رزومه آنلاین، سفارشی‌سازی با ۱۲ قالب و کد HTML دلخواه، دستیار هوش مصنوعی و پنل مدیریت حرفه‌ای',
      render: () => (
        <div className="flex h-full flex-col justify-between gap-6">
          <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 border-2 border-[var(--border)] bg-[var(--invert-bg)] px-3 py-1 font-mono text-xs font-bold text-[var(--invert-fg)]">
                <Terminal size={14} />
                <span>PORTFOLIO BUILDER PLATFORM</span>
              </div>
              <h2 className="text-3xl font-black leading-tight md:text-5xl">
                پورتفولیوی حرفه‌ای خود را در چند دقیقه بسازید، ویرایش کنید و منتشر نمایید.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--muted)] md:text-base">
                این سامانه یک پلتفرم دوزبانه (فارسی راست‌به‌چپ و انگلیسی) با طراحی نیمه‌بروتالیست است که
                کاربران بدون نیاز به کدنویسی — یا با کنترل کامل روی کد HTML/CSS — پورتفولیوی شخصی
                خود را روی آدرس اختصاصی منتشر می‌کنند.
              </p>
            </div>

            <div className="brutal-box brutal-shadow space-y-3 bg-[var(--bg)] p-5">
              <div className="border-b-2 border-[var(--border)] pb-2 font-mono text-xs font-bold text-[var(--muted)]">
                وضعیت زنده سامانه
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="border border-[var(--border-subtle)] bg-[var(--surface)] p-3">
                  <div className="font-mono text-2xl font-black">
                    {stats ? toPersianDigits(stats.total_portfolios) : '۵+'}
                  </div>
                  <div className="mt-1 text-[11px] font-bold text-[var(--muted)]">کل پورتفولیوها</div>
                </div>
                <div className="border border-[var(--border-subtle)] bg-[var(--surface)] p-3">
                  <div className="font-mono text-2xl font-black">۱۲</div>
                  <div className="mt-1 text-[11px] font-bold text-[var(--muted)]">قالب آماده</div>
                </div>
                <div className="border border-[var(--border-subtle)] bg-[var(--surface)] p-3">
                  <div className="font-mono text-2xl font-black">۹</div>
                  <div className="mt-1 text-[11px] font-bold text-[var(--muted)]">انیمیشن زنده</div>
                </div>
              </div>
              <div className="border-t border-[var(--border-subtle)] pt-2 text-xs text-[var(--muted)]">
                شامل پنل کاربری چند‌پورتفولیو، خروجی PNG/PDF، بکاپ ZIP و دستیار Gemini AI
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t-2 border-[var(--border-subtle)] pt-4 sm:grid-cols-4">
            <div className="border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-xs font-bold">
              ۰۱ · فرم و ویرایشگر متن پیشرفته
            </div>
            <div className="border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-xs font-bold">
              ۰۲ · قالب‌های آماده یا HTML دلخواه
            </div>
            <div className="border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-xs font-bold">
              ۰۳ · دستیار هوشمند متن و کد
            </div>
            <div className="border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-xs font-bold">
              ۰۴ · پنل بکاپ، PNG و PDF
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'problem-solution',
      badge: 'مسئله و راه‌حل',
      title: 'چرا این پلتفرم ساخته شده است؟',
      subtitle: 'ترکیب سادگی ابزارهای فرم‌محور با انعطاف‌پذیری کامل توسعه وب و هوش مصنوعی',
      render: () => (
        <div className="grid h-full gap-5 md:grid-cols-2">
          <div className="brutal-box flex flex-col justify-between bg-[var(--bg)] p-6">
            <div className="space-y-4">
              <div className="inline-block border-2 border-[var(--border)] px-3 py-1 text-xs font-extrabold">
                چالش‌های روش‌های سنتی
              </div>
              <ul className="space-y-3 text-sm leading-relaxed">
                <li className="border-s-2 border-[var(--border)] ps-3">
                  پلتفرم‌های آماده معمولاً محدود به یک قالب خشک هستند و امکان ویرایش کد HTML یا آپلود
                  صفحه اختصاصی را نمی‌دهند.
                </li>
                <li className="border-s-2 border-[var(--border)] ps-3">
                  نوشتن پورتفولیو از صفر زمان‌بر است و برای نمایش صحیح متن‌های فارسی (RTL) و انگلیسی
                  نیازمند تنظیمات دقیق است.
                </li>
                <li className="border-s-2 border-[var(--border)] ps-3">
                  نگهداری چند نسخه از رزومه (مثلاً برای فرصت‌های شغلی متفاوت)، گرفتن بکاپ کامل و دریافت
                  خروجی عکس یا PDF کار دشواری است.
                </li>
              </ul>
            </div>
            <div className="mt-4 font-mono text-xs text-[var(--muted)]">BEFORE // FRAGMENTED WORKFLOW</div>
          </div>

          <div className="brutal-box brutal-shadow flex flex-col justify-between bg-[var(--invert-bg)] p-6 text-[var(--invert-fg)]">
            <div className="space-y-4">
              <div className="inline-block border-2 border-current px-3 py-1 text-xs font-extrabold">
                راه‌حل یکپارچه پلتفرم ما
              </div>
              <ul className="space-y-3 text-sm leading-relaxed">
                <li className="border-s-2 border-current ps-3">
                  ثبت‌نام سریع، فرم کامل پروفایل، ویرایشگر متنی پیشرفته Tiptap، لینک‌های آیکون‌دار و آپلود
                  رزومه PDF تا ۵ مگابایت.
                </li>
                <li className="border-s-2 border-current ps-3">
                  انتخاب آزاد بین ۱۲ قالب آماده با استایل منحصربه‌فرد، ویرایش مستقیم کد HTML/CSS یا
                  آپلود فایل شخصی با پیش‌نمایش زنده شناور.
                </li>
                <li className="border-s-2 border-current ps-3">
                  پنل کاربری اختصاصی برای ساخت چند پورتفولیو، بکاپ/بازیابی ZIP، خروجی PNG/PDF و دستیار
                  هوش مصنوعی Gemini در متن و کد.
                </li>
              </ul>
            </div>
            <div className="mt-4 font-mono text-xs opacity-75">AFTER // ALL-IN-ONE PORTFOLIO STUDIO</div>
          </div>
        </div>
      ),
    },
    {
      id: 'editor-features',
      badge: 'ویرایشگر و محتوا',
      title: 'فرم ساختاری + ویرایشگر متن پیشرفته',
      subtitle: 'تمام ابزارهای مورد نیاز برای ورود اطلاعات پروفایل، فایل رزومه و بخش‌های متنی نامحدود',
      render: () => (
        <div className="grid h-full gap-4 md:grid-cols-2">
          <div className="brutal-box space-y-2.5 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 text-base font-extrabold">
              <FileText size={18} />
              <span>۱. اطلاعات پایه و فایل‌ها</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              نام کامل، عنوان شغلی، بیوگرافی کوتاه، شماره تماس، ایمیل، شهر/موقعیت مکانی و آپلود تصویر
              پروفایل (PNG/JPG/WEBP تا ۵ مگابایت) به همراه آپلود و مشاهده مستقیم فایل رزومه PDF.
            </p>
          </div>

          <div className="brutal-box space-y-2.5 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 text-base font-extrabold">
              <Globe size={18} />
              <span>۲. لینک‌های ارتباطی با آیکون اختصاصی</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              افزودن لینک‌های GitHub، LinkedIn، Telegram، X/Twitter، Instagram، YouTube، Dribbble،
              وب‌سایت و ایمیل با رندر خودکار آیکون‌های SVG در صفحه نهایی پورتفولیو.
            </p>
          </div>

          <div className="brutal-box space-y-2.5 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 text-base font-extrabold">
              <Layers size={18} />
              <span>۳. بخش‌های متنی نامحدود (Rich Text Editor)</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              با دکمه «افزودن متن جدید» می‌توانید بی‌نهایت بخش با تیتر دلخواه (مثل تجربیات کاری،
              پروژه‌ها، تحصیلات و مهارت‌ها) ایجاد کنید، جابه‌جا نمایید و با ویرایشگر Tiptap قالب‌بندی کنید.
            </p>
          </div>

          <div className="brutal-box space-y-2.5 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 text-base font-extrabold">
              <Sparkles size={18} />
              <span>۴. پیش‌نمایش زنده در پنجره شناور</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              هر تغییری در متن، لینک‌ها، تم یا پس‌زمینه به‌صورت خودکار در پنجره پیش‌نمایش شناور (با
              قابلیت کوچک‌کردن، تمام‌صفحه یا بستن کامل) بازتاب داده می‌شود.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'themes-html',
      badge: 'طراحی و کد HTML',
      title: '۱۲ قالب اختصاصی، کدنویسی HTML و آپلود فایل شخصی',
      subtitle: 'ساختار ماژولار با پشتیبانی همزمان از قالب‌های آماده رنگارنگ و ویرایشگر کد CodeMirror',
      render: () => (
        <div className="flex h-full flex-col justify-between gap-5">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="brutal-box bg-[var(--bg)] p-4">
              <div className="mb-1 flex items-center gap-2 text-sm font-extrabold">
                <Palette size={16} />
                <span>حالت ۱: قالب‌های آماده</span>
              </div>
              <p className="text-xs text-[var(--muted)]">
                انتخاب بین ۱۲ قالب با چیدمان، فونت، سایه، برش گوشه و پالت رنگی کاملاً متفاوت.
              </p>
            </div>
            <div className="brutal-box bg-[var(--bg)] p-4">
              <div className="mb-1 flex items-center gap-2 text-sm font-extrabold">
                <Code2 size={16} />
                <span>حالت ۲: سفارشی‌سازی HTML</span>
              </div>
              <p className="text-xs text-[var(--muted)]">
                ویرایش مستقیم HTML/CSS با CodeMirror و درج متغیرهایی مانند{' '}
                <code dir="ltr">{'{{name}}'}</code> و <code dir="ltr">{'{{sections_html}}'}</code>.
              </p>
            </div>
            <div className="brutal-box bg-[var(--bg)] p-4">
              <div className="mb-1 flex items-center gap-2 text-sm font-extrabold">
                <FileText size={16} />
                <span>حالت ۳: آپلود فایل .html</span>
              </div>
              <p className="text-xs text-[var(--muted)]">
                آپلود فایل HTML آماده خودتان تا ۲ مگابایت برای اجرا روی آدرس مستقیم پورتفولیو.
              </p>
            </div>
          </div>

          <div>
            <div className="mb-2.5 text-xs font-extrabold text-[var(--muted)]">
              نمونه پالت برخی از ۱۲ قالب موجود در سیستم:
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {themeSwatches.map((sw) => (
                <div
                  key={sw.name}
                  className="border-2 border-[var(--border)] p-3.5"
                  style={{ backgroundColor: sw.bg, color: sw.fg }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">{sw.name}</span>
                    <span
                      className="inline-block h-4 w-4 border border-current"
                      style={{ backgroundColor: sw.accent }}
                    />
                  </div>
                  <div className="mt-2 font-mono text-[10px] opacity-80">
                    {sw.bg} · {sw.accent}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'backgrounds',
      badge: 'پس‌زمینه‌های پورتفولیو',
      title: 'شخصی‌سازی کامل پس‌زمینه با تصاویر و ۹ انیمیشن زنده',
      subtitle: 'موتور اختصاصی پس‌زمینه در بک‌اند با قابلیت تزریق خودکار روی تمام قالب‌ها و کدهای شخصی',
      render: () => (
        <div className="grid h-full gap-5 md:grid-cols-[1fr_1.2fr]">
          <div className="space-y-3">
            <div className="brutal-box bg-[var(--bg)] p-4">
              <div className="text-sm font-extrabold">۱. تصاویر گرافیکی آماده سایت</div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                پس‌زمینه‌های استاتیک برداری (SVG) آماده برای ظاهر مینیمال و بارگذاری آنی.
              </p>
            </div>
            <div className="brutal-box bg-[var(--bg)] p-4">
              <div className="text-sm font-extrabold">۲. آپلود تصویر دلخواه کاربر</div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                آپلود عکس اختصاصی تا ۵ مگابایت با آدرس اختصاصی برای هر پورتفولیو.
              </p>
            </div>
            <div className="brutal-box bg-[var(--bg)] p-4">
              <div className="text-sm font-extrabold">۳. انتخاب رنگ پایه انیمیشن</div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                امکان تغییر رنگ پس‌زمینه هر انیمیشن به رنگ دلخواه یا بازگشت به رنگ پیش‌فرض آن افکت.
              </p>
            </div>
          </div>

          <div className="brutal-box bg-[var(--bg)] p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-extrabold">
              <Sparkles size={16} />
              <span>۹ انیمیشن زنده Canvas قابل اجرا در پس‌زمینه:</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {animItems.map((item, idx) => (
                <div
                  key={item}
                  className="border-2 border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2.5 text-xs font-bold"
                >
                  <span className="me-1.5 font-mono text-[10px] text-[var(--muted)]">
                    ۰{idx + 1}
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'ai-assist',
      badge: 'هوش مصنوعی',
      title: 'دستیار هوش مصنوعی در ویرایشگر متن و کد HTML',
      subtitle: 'قدرت‌گرفته از مدل پرسرعت Gemini 3.5 Flash-Lite برای بیشترین تعداد درخواست رایگان',
      render: () => (
        <div className="grid h-full gap-5 md:grid-cols-2">
          <div className="brutal-box flex flex-col justify-between bg-[var(--bg)] p-5">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 border-2 border-[var(--border)] bg-[var(--invert-bg)] px-2.5 py-1 text-xs font-bold text-[var(--invert-fg)]">
                <Bot size={14} />
                <span>دستیار ویرایشگر متن (Tiptap)</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                با شناخت خودکار اطلاعات پروفایل کاربر (نام، عنوان شغلی، بیو و شهر)، محتوای بخش‌های
                پورتفولیو را تولید یا بازنویسی می‌کند:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'تولید متن و پیشنهاد تیتر',
                  'حرفه‌ای‌تر کردن لحن',
                  'خلاصه‌سازی',
                  'توضیح بیشتر',
                  'اصلاح نگارش',
                  'ترجمه فارسی ↔ انگلیسی',
                ].map((tag) => (
                  <span key={tag} className="border border-[var(--border)] px-2 py-1 text-[11px] font-bold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--muted)]">
              همراه با دکمه «بازگردانی قبلی (Undo)» برای برگرداندن متن قبلی با یک کلیک.
            </div>
          </div>

          <div className="brutal-box flex flex-col justify-between bg-[var(--bg)] p-5">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 border-2 border-[var(--border)] bg-[var(--invert-bg)] px-2.5 py-1 text-xs font-bold text-[var(--invert-fg)]">
                <Wand2 size={14} />
                <span>دستیار کد HTML / CSS (CodeMirror)</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                طراحی کامل صفحه پورتفولیو یا اعمال تغییرات دقیق روی کد فعلی، با حفظ متغیرهای قالب
                (<code dir="ltr">{'{{name}}'}</code>، <code dir="ltr">{'{{sections_html}}'}</code> و...):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'تولید قالب کامل HTML5',
                  'ویرایش کد فعلی با پرامپت',
                  'زیباسازی CSS و ریسپانسیو',
                  'رفع خطاهای HTML و RTL',
                ].map((tag) => (
                  <span key={tag} className="border border-[var(--border)] px-2 py-1 text-[11px] font-bold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--muted)]">
              Fallback Chain: gemini-3.5-flash-lite → gemini-flash-lite-latest → gemini-3.1-flash-lite
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'user-panel',
      badge: 'پنل کاربری و خروجی',
      title: 'پنل مدیریت جامع: چند پورتفولیو، بکاپ ZIP و خروجی PNG/PDF',
      subtitle: 'کنترل کامل کاربر بر نسخه‌های مختلف پورتفولیو، پشتیبان‌گیری ایمن و فایل‌های چاپی',
      render: () => (
        <div className="grid h-full gap-4 md:grid-cols-3">
          <div className="brutal-box flex flex-col justify-between bg-[var(--bg)] p-5">
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface-alt)]">
                <LayoutGrid size={20} />
              </div>
              <h3 className="text-base font-extrabold">۱. ساخت چند پورتفولیو</h3>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                ساخت بی‌نهایت پورتفولیو در یک حساب کاربری (مثلاً نسخه فارسی، نسخه انگلیسی یا رزومه
                مخصوص بک‌اند/فرانت‌اند)، کپی‌کردن، حذف، و تعیین پورتفولیوی اصلی برای آدرس کوتاه.
              </p>
            </div>
            <div className="mt-3 font-mono text-[11px] text-[var(--muted)]">/user/panel</div>
          </div>

          <div className="brutal-box flex flex-col justify-between bg-[var(--bg)] p-5">
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface-alt)]">
                <Archive size={20} />
              </div>
              <h3 className="text-base font-extrabold">۲. بکاپ‌گیری و بازیابی (.zip)</h3>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                دریافت فایل ZIP از یک پورتفولیو یا کل پنل شامل{' '}
                <code dir="ltr">manifest.json</code>، فایل‌های آپلودشده (آواتار، رزومه PDF، پس‌زمینه،
                HTML) و نسخه مستقل HTML، به همراه قابلیت آپلود و بازیابی مجدد.
              </p>
            </div>
            <div className="mt-3 font-mono text-[11px] text-[var(--muted)]">/api/panel/backup-all</div>
          </div>

          <div className="brutal-box flex flex-col justify-between bg-[var(--bg)] p-5">
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface-alt)]">
                <ImageDown size={20} />
              </div>
              <h3 className="text-base font-extrabold">۳. دانلود تصویر PNG و فایل PDF</h3>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                رندر باکیفیت صفحه واقعی پورتفولیو با فونت‌های فارسی و انیمیشن‌ها و تبدیل آن به فایل
                تصویری PNG با وضوح بالا یا فایل PDF استاندارد A4 چندصفحه‌ای.
              </p>
            </div>
            <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-[var(--muted)]">
              <FileDown size={13} />
              <span>modern-screenshot + jsPDF</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'discover-privacy',
      badge: 'کشف و حریم خصوصی',
      title: 'صفحه کشف پورتفولیوها و کنترل دسترسی عمومی / خصوصی',
      subtitle: 'جستجوی هوشمند استعدادها در صفحه /discover همزمان با حفظ حریم خصوصی لینک‌های اختصاصی',
      render: () => (
        <div className="grid h-full gap-5 md:grid-cols-2">
          <div className="brutal-box space-y-3 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 text-base font-extrabold">
              <Compass size={18} />
              <span>امکانات صفحه کشف (/discover)</span>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-[var(--muted)]">
              <li className="flex items-center gap-2">
                <Briefcase size={14} className="shrink-0 text-[var(--fg)]" />
                <span>جستجو در نام، عنوان شغلی، مهارت‌ها، لینک‌ها و متن بخش‌ها + فیلتر «آماده به کار».</span>
              </li>
              <li className="flex items-center gap-2">
                <Sparkles size={14} className="shrink-0 text-[var(--fg)]" />
                <span>نمایش ۳ پورتفولیوی پربازدید ماه همراه با دکمه «نمایش بیشتر».</span>
              </li>
              <li className="flex items-center gap-2">
                <Layers size={14} className="shrink-0 text-[var(--fg)]" />
                <span>بخش‌های فشرده برای «آماده به کار» و «جدیدترین پورتفولیوها».</span>
              </li>
            </ul>
          </div>

          <div className="brutal-box space-y-3 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 text-base font-extrabold">
              <ShieldCheck size={18} />
              <span>حریم خصوصی و شناسه‌های تصادفی</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              هر کاربر و هر پورتفولیو دارای شناسه تصادفی ۱۰ کاراکتری (هگز) به‌جای اعداد ترتیبی است.
              در صورت تنظیم وضعیت روی «خصوصی»:
            </p>
            <div className="border-2 border-[var(--border)] bg-[var(--surface-alt)] p-3 text-xs font-bold">
              <div className="flex items-center gap-2">
                <Lock size={14} />
                <span>پورتفولیو از نتایج جستجو و صفحه کشف پنهان می‌ماند، اما با لینک مستقیم قابل مشاهده است.</span>
              </div>
            </div>
            <code dir="ltr" className="block border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2 font-mono text-xs">
              /users/&lt;user_id&gt;/portfolio · /users/&lt;user_id&gt;/resume
            </code>
          </div>
        </div>
      ),
    },
    {
      id: 'architecture',
      badge: 'معماری فنی',
      title: 'ساختار مهندسی پروژه و فناوری‌های استفاده‌شده',
      subtitle: 'جداسازی تمیز فرانت‌اند و بک‌اند، ذخیره‌سازی متمرکز در پوشه data و استقرار با Docker',
      render: () => (
        <div className="grid h-full gap-4 md:grid-cols-3">
          <div className="brutal-box space-y-3 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 font-mono text-sm font-extrabold">
              <Globe size={16} />
              <span>Frontend (React + TS)</span>
            </div>
            <ul className="space-y-1.5 font-mono text-xs text-[var(--muted)]">
              <li>• React 18 + Vite 6 + Tailwind CSS</li>
              <li>• Tiptap (ویرایشگر متن پیشرفته)</li>
              <li>• CodeMirror 6 (ویرایشگر HTML)</li>
              <li>• modern-screenshot + jsPDF</li>
              <li>• دوزبانه (FA RTL / EN LTR) + تم شب/روز</li>
            </ul>
          </div>

          <div className="brutal-box space-y-3 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 font-mono text-sm font-extrabold">
              <Server size={16} />
              <span>Backend (Python FastAPI)</span>
            </div>
            <ul className="space-y-1.5 font-mono text-xs text-[var(--muted)]">
              <li>• FastAPI + Pydantic v2</li>
              <li>• auth_router · panel_router</li>
              <li>• portfolio_router · discover_router</li>
              <li>• public_users_router · ai_router</li>
              <li>• موتور قالب‌ها و پس‌زمینه + بکاپ ZIP</li>
            </ul>
          </div>

          <div className="brutal-box space-y-3 bg-[var(--bg)] p-5">
            <div className="flex items-center gap-2 font-mono text-sm font-extrabold">
              <Database size={16} />
              <span>Data & Deployment</span>
            </div>
            <ul className="space-y-1.5 font-mono text-xs text-[var(--muted)]">
              <li>• پوشه یکپارچه data/</li>
              <li>• SQLite (portfolio.db) + مهاجرت خودکار</li>
              <li>• ذخیره فایل‌ها بر اساس user_id / portfolio_id</li>
              <li>• Dockerfile برای بک‌اند و Nginx فرانت‌اند</li>
              <li>• docker-compose.yml + Git</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'closing',
      badge: 'مسیرها و جمع‌بندی',
      title: 'آماده استفاده و تست مسیرهای اصلی سامانه',
      subtitle: 'تمام بخش‌های پلتفرم در دسترس هستند — هم‌اکنون وارد کشف پورتفولیوها یا پنل کاربری شوید',
      render: () => (
        <div className="flex h-full flex-col justify-between gap-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { path: '/', label: 'صفحه اصلی و شمارنده زنده' },
              { path: '/discover', label: 'کشف، فیلتر و جستجوی پورتفولیوها' },
              { path: '/user/panel', label: 'پنل چندپورتفولیو، بکاپ ZIP و PNG/PDF' },
              { path: '/user/editor', label: 'ویرایشگر فرم، Tiptap، کد و هوش مصنوعی' },
              { path: '/users/<id>/portfolio', label: 'آدرس عمومی یا مستقیم پورتفولیو' },
              { path: '/presentation', label: 'اسلایدهای ارائه پروژه (همین صفحه)' },
            ].map((route) => (
              <div key={route.path} className="brutal-box bg-[var(--bg)] p-4">
                <code dir="ltr" className="block font-mono text-xs font-extrabold">
                  {route.path}
                </code>
                <div className="mt-1.5 text-xs text-[var(--muted)]">{route.label}</div>
              </div>
            ))}
          </div>

          <div className="brutal-box brutal-shadow flex flex-wrap items-center justify-between gap-4 bg-[var(--invert-bg)] p-6 text-[var(--invert-fg)]">
            <div>
              <h3 className="text-lg font-extrabold">می‌خواهید پلتفرم را امتحان کنید؟</h3>
              <p className="mt-1 text-xs opacity-80">
                از دکمه‌های روبه‌رو برای مشاهده پورتفولیوهای عمومی یا ساخت پورتفولیوی خودتان استفاده
                کنید.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="border-2 border-current px-4 py-2 text-xs font-bold hover:opacity-80"
              >
                مشاهده کشف پورتفولیوها
              </button>
              <button
                type="button"
                onClick={() => onNavigate('panel')}
                className="border-2 border-current bg-[var(--bg)] px-4 py-2 text-xs font-bold text-[var(--fg)] hover:opacity-90"
              >
                ورود به پنل / ساخت پورتفولیو
              </button>
            </div>
          </div>
        </div>
      ),
    },
  ]

  const total = slides.length

  const goNext = useCallback(() => {
    setCurrent((prev) => Math.min(prev + 1, total - 1))
  }, [total])

  const goPrev = useCallback(() => {
    setCurrent((prev) => Math.max(prev - 1, 0))
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen()
      } else if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch {
      // ignore if browser blocks fullscreen
    }
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        e.preventDefault()
        goPrev()
      } else if (e.key.toLowerCase() === 'g') {
        setGridView((v) => !v)
      } else if (e.key.toLowerCase() === 'f') {
        void toggleFullscreen()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goNext, goPrev])

  const activeSlide = slides[current]

  return (
    <main
      dir="rtl"
      lang="fa"
      data-testid="presentation-page"
      className="mx-auto max-w-7xl space-y-5 px-4 py-6"
    >
      {/* PowerPoint Top Ribbon */}
      <section className="no-print brutal-box brutal-shadow flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]">
            <Presentation size={20} />
          </span>
          <div>
            <h1 className="text-lg font-extrabold md:text-xl">ارائه پروژه پورتفولیو</h1>
            <p className="text-xs text-[var(--muted)]">
              اسلاید {toPersianDigits(current + 1)} از {toPersianDigits(total)} · کلیدهای جهت‌نما برای
              جابه‌جایی
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGridView((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${
              gridView ? 'brutal-btn-primary' : 'brutal-btn'
            }`}
          >
            <Grid size={14} />
            <span>{gridView ? 'بستن نمای شبکه‌ای' : 'نمای همه اسلایدها'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold"
          >
            <Printer size={14} />
            <span>چاپ / ذخیره PDF</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{isFullscreen ? 'خروج از تمام‌صفحه' : 'نمایش تمام‌صفحه'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="brutal-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold"
          >
            <span>بازگشت به سایت</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </section>

      {/* Slide Sorter Grid View OR Interactive Single-Slide Stage */}
      {gridView ? (
        <section className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setCurrent(idx)
                setGridView(false)
              }}
              className={`brutal-box brutal-shadow flex flex-col justify-between gap-3 p-5 text-start transition-transform hover:-translate-y-0.5 ${
                idx === current ? 'ring-2 ring-[var(--border)]' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="border border-[var(--border)] bg-[var(--surface-alt)] px-2 py-0.5 font-mono text-[10px] font-bold">
                  اسلاید {toPersianDigits(idx + 1)}
                </span>
                <span className="text-[11px] font-bold text-[var(--muted)]">{s.badge}</span>
              </div>
              <div>
                <h2 className="text-base font-extrabold">{s.title}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--muted)]">{s.subtitle}</p>
              </div>
            </button>
          ))}
        </section>
      ) : (
        <section
          ref={stageRef}
          className={`no-print flex flex-col justify-between bg-[var(--bg)] ${
            isFullscreen ? 'min-h-screen p-6 md:p-10' : ''
          }`}
        >
          {/* Active 16:9 Slide Canvas */}
          <div
            data-testid={`slide-card-${current + 1}`}
            className="brutal-box brutal-shadow flex min-h-[540px] flex-1 flex-col justify-between p-6 md:p-10"
          >
            {/* Slide Header */}
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b-2 border-[var(--border)] pb-4">
              <div>
                <div className="mb-1.5 inline-block border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-0.5 text-[11px] font-bold">
                  {activeSlide.badge}
                </div>
                <h2 className="text-xl font-black md:text-3xl">{activeSlide.title}</h2>
                <p className="mt-1 text-xs text-[var(--muted)] md:text-sm">
                  {activeSlide.subtitle}
                </p>
              </div>
              <div className="font-mono text-xs font-bold text-[var(--muted)]">
                {toPersianDigits(current + 1)} / {toPersianDigits(total)}
              </div>
            </div>

            {/* Slide Body */}
            <div className="flex-1">{activeSlide.render()}</div>

            {/* Progress Bar */}
            <div className="mt-6 h-1.5 w-full bg-[var(--border-subtle)]">
              <div
                className="h-full bg-[var(--border)] transition-all duration-300"
                style={{ width: `${((current + 1) / total) * 100}%` }}
              />
            </div>
          </div>

          {/* Bottom Presenter Navigation */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={current === 0}
              onClick={goPrev}
              data-testid="slide-prev-btn"
              className="brutal-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
            >
              <ArrowRight size={15} />
              <span>اسلاید قبلی</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  title={`${toPersianDigits(idx + 1)}: ${s.title}`}
                  onClick={() => setCurrent(idx)}
                  className={`h-7 min-w-[28px] border px-2 font-mono text-xs font-bold ${
                    idx === current
                      ? 'border-[var(--border)] bg-[var(--invert-bg)] text-[var(--invert-fg)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border)]'
                  }`}
                >
                  {toPersianDigits(idx + 1)}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={current === total - 1}
              onClick={goNext}
              data-testid="slide-next-btn"
              className="brutal-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
            >
              <span>اسلاید بعدی</span>
              <ChevronLeft size={15} />
            </button>
          </div>
        </section>
      )}

      {/* Print-Only Deck: All Slides One Per Landscape Page */}
      <div className="print-slides hidden">
        {slides.map((s, idx) => (
          <section key={`print-${s.id}`} className="print-slide-page brutal-box flex flex-col justify-between p-8">
            <div className="mb-5 flex items-start justify-between border-b-2 border-[var(--border)] pb-3">
              <div>
                <span className="border border-[var(--border)] px-2 py-0.5 text-[11px] font-bold">
                  {s.badge}
                </span>
                <h2 className="mt-1 text-2xl font-black">{s.title}</h2>
                <p className="text-xs text-[var(--muted)]">{s.subtitle}</p>
              </div>
              <span className="font-mono text-xs font-bold">
                {toPersianDigits(idx + 1)} / {toPersianDigits(total)}
              </span>
            </div>
            <div className="flex-1">{s.render()}</div>
          </section>
        ))}
      </div>
    </main>
  )
}
