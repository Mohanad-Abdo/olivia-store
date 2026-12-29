import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export const NotFoundPage: React.FC = () => {
  const { lang } = useApp();

  return (
    <div className="relative z-10 mx-auto max-w-xl px-4 py-24 text-center space-y-5">
      <div className="font-display text-6xl font-bold text-[#C98A1A]">404</div>
      <h1 className="font-display text-2xl font-bold text-[#241A12]">
        {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
      </h1>
      <p className="text-sm text-[#6B5848]">
        {lang === 'ar'
          ? 'عذرًا، لم نتمكن من العثور على الصفحة التي تبحث عنها.'
          : 'Sorry, the page you are looking for does not exist.'}
      </p>
      <Link
        to="/"
        className="inline-block rounded-xl bg-gradient-to-r from-[#B87308] to-[#DF961C] px-6 py-3 text-xs font-semibold text-[#FCF9F2] shadow-xs hover:from-[#9E650D] hover:to-[#C98A1A]"
      >
        {lang === 'ar' ? 'العودة للرئيسية' : 'Return Home'}
      </Link>
    </div>
  );
};
