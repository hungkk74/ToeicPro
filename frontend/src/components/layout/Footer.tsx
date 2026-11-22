import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';

const INFO_LINKS = [
  { href: '/quy-che-khao-thi', label: 'Quy chế khảo thí' },
  { href: '/quy-doi-diem-ets', label: 'Quy đổi điểm ETS' },
  { href: '/chinh-sach-bao-hanh', label: 'Chính sách bảo hành' },
  { href: '/tac-gia', label: 'Tác giả' },
];

const LINK_CLASS =
  'rounded text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-lg font-bold tracking-tight text-slate-900">
            Toeic<span className="text-blue-600">Pro</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600">
            Thi thử TOEIC Listening &amp; Reading trực tuyến, chấm điểm theo thang ETS.
          </p>
        </div>

        <nav aria-labelledby="footer-info">
          <h2 id="footer-info" className="text-sm font-semibold text-slate-900">
            Thông tin
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            {INFO_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-slate-900">Liên hệ</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              132 Cầu Diễn, Bắc Từ Liêm, Hà Nội
            </li>
            <li className="flex items-center gap-2">
              <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
              +84 123 456 789
            </li>
            <li className="flex items-center gap-2">
              <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
              support@toeicpro.vn
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-5 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>© 2026 ToeicPro</p>
          <div className="flex gap-5">
            <Link href="/dieu-khoan-su-dung" className={LINK_CLASS}>
              Điều khoản sử dụng
            </Link>
            <Link href="/bao-mat-thong-tin" className={LINK_CLASS}>
              Bảo mật thông tin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
