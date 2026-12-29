import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  const { lang, t, settings } = useApp();

  const whatsappDigits = (settings?.whatsappNumber || '+201017865543').replace(/\D+/g, '');
  const whatsappHref = `https://wa.me/${whatsappDigits}`;
  const facebookHref =
    settings?.facebookUrl || 'https://www.facebook.com/profile.php?id=61575856919357';
  const supportEmail = settings?.supportEmail || 'hello@olivia-store.net';

  return (
    <footer className="relative z-10 border-t border-[#241A12]/10 bg-[#241A12] text-[#FCF9F2]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand Story */}
          <div className="space-y-4">
            <BrandLogo tone="light" size="md" />
            <p className="text-sm leading-relaxed text-[#F4ECDD]/80">{t.footer.aboutBody}</p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-[#E5B85C]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C98A1A]/35 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.hero.purityGuarantee}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C98A1A]/35 px-3 py-1">
                <Truck className="h-3.5 w-3.5" />
                {t.hero.egyptDelivery}
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#E5B85C]">
              {t.footer.linksTitle}
            </h3>
            <ul className="space-y-2 text-sm text-[#F4ECDD]/80">
              <li>
                <Link to="/" className="hover:text-[#E5B85C] transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#E5B85C] transition-colors">
                  {t.nav.shop}
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#E5B85C] transition-colors">
                  {t.nav.track}
                </Link>
              </li>
              <li>
                <Link to="/policies" className="hover:text-[#E5B85C] transition-colors">
                  {t.nav.policies}
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge & Contact */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#E5B85C]">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-2.5 text-sm text-[#F4ECDD]/85">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-[#E5B85C] transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#C98A1A]" />
                <span dir="ltr">{settings?.whatsappNumber || '+20 101 786 5543'}</span>
              </a>
              <a
                href={`mailto:${supportEmail}`}
                className="flex items-center gap-2 hover:text-[#E5B85C] transition-colors"
              >
                <Mail className="h-4 w-4 text-[#C98A1A]" />
                <span>{supportEmail}</span>
              </a>
              <div className="flex flex-wrap gap-2 pt-2">
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-[#F4ECDD]/20 px-3 py-1.5 text-xs hover:border-[#C98A1A] hover:text-[#E5B85C]"
                >
                  {lang === 'ar' ? 'فيسبوك' : 'Facebook'}
                </a>
                {settings?.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[#F4ECDD]/20 px-3 py-1.5 text-xs hover:border-[#C98A1A] hover:text-[#E5B85C]"
                  >
                    Instagram
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#F4ECDD]/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F4ECDD]/60">
          <p>
            {t.footer.rights} — {new Date().getFullYear()}
          </p>
          <p>{t.brandTagline}</p>
        </div>
      </div>
    </footer>
  );
};
