export interface GovernorateOption {
  value: string;
  labelAr: string;
  labelEn: string;
  zoneId: 'cairo-giza' | 'lower-egypt' | 'upper-egypt' | 'sinai-border';
}

export const EGYPT_GOVERNORATES: GovernorateOption[] = [
  { value: 'القاهرة', labelAr: 'القاهرة', labelEn: 'Cairo', zoneId: 'cairo-giza' },
  { value: 'الجيزة', labelAr: 'الجيزة', labelEn: 'Giza', zoneId: 'cairo-giza' },
  { value: 'الإسكندرية', labelAr: 'الإسكندرية', labelEn: 'Alexandria', zoneId: 'lower-egypt' },
  { value: 'الدقهلية', labelAr: 'الدقهلية', labelEn: 'Dakahlia', zoneId: 'lower-egypt' },
  { value: 'القليوبية', labelAr: 'القليوبية', labelEn: 'Qalyubia', zoneId: 'lower-egypt' },
  { value: 'الشرقية', labelAr: 'الشرقية', labelEn: 'Sharqia', zoneId: 'lower-egypt' },
  { value: 'الغربية', labelAr: 'الغربية', labelEn: 'Gharbia', zoneId: 'lower-egypt' },
  { value: 'المنوفية', labelAr: 'المنوفية', labelEn: 'Monufia', zoneId: 'lower-egypt' },
  { value: 'البحيرة', labelAr: 'البحيرة', labelEn: 'Beheira', zoneId: 'lower-egypt' },
  { value: 'كفر الشيخ', labelAr: 'كفر الشيخ', labelEn: 'Kafr El Sheikh', zoneId: 'lower-egypt' },
  { value: 'دمياط', labelAr: 'دمياط', labelEn: 'Damietta', zoneId: 'lower-egypt' },
  { value: 'بورسعيد', labelAr: 'بورسعيد', labelEn: 'Port Said', zoneId: 'lower-egypt' },
  { value: 'الإسماعيلية', labelAr: 'الإسماعيلية', labelEn: 'Ismailia', zoneId: 'lower-egypt' },
  { value: 'السويس', labelAr: 'السويس', labelEn: 'Suez', zoneId: 'lower-egypt' },
  { value: 'الفيوم', labelAr: 'الفيوم', labelEn: 'Faiyum', zoneId: 'upper-egypt' },
  { value: 'بني سويف', labelAr: 'بني سويف', labelEn: 'Beni Suef', zoneId: 'upper-egypt' },
  { value: 'المنيا', labelAr: 'المنيا', labelEn: 'Minya', zoneId: 'upper-egypt' },
  { value: 'أسيوط', labelAr: 'أسيوط', labelEn: 'Asyut', zoneId: 'upper-egypt' },
  { value: 'سوهاج', labelAr: 'سوهاج', labelEn: 'Sohag', zoneId: 'upper-egypt' },
  { value: 'قنا', labelAr: 'قنا', labelEn: 'Qena', zoneId: 'upper-egypt' },
  { value: 'الأقصر', labelAr: 'الأقصر', labelEn: 'Luxor', zoneId: 'upper-egypt' },
  { value: 'أسوان', labelAr: 'أسوان', labelEn: 'Aswan', zoneId: 'upper-egypt' },
  { value: 'البحر الأحمر', labelAr: 'البحر الأحمر', labelEn: 'Red Sea', zoneId: 'upper-egypt' },
  { value: 'الوادي الجديد', labelAr: 'الوادي الجديد', labelEn: 'New Valley', zoneId: 'upper-egypt' },
  { value: 'مطروح', labelAr: 'مطروح', labelEn: 'Matrouh', zoneId: 'sinai-border' },
  { value: 'شمال سيناء', labelAr: 'شمال سيناء', labelEn: 'North Sinai', zoneId: 'sinai-border' },
  { value: 'جنوب سيناء', labelAr: 'جنوب سيناء', labelEn: 'South Sinai', zoneId: 'sinai-border' },
];
