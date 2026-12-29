import { Router } from 'express';
import { getOrCreateSettings } from '../services/pricingService.js';

const router = Router();

router.get('/public', async (_req, res) => {
  const settings = await getOrCreateSettings();

  return res.json({
    settings: {
      brandNameAr: settings.brandNameAr,
      brandNameEn: settings.brandNameEn,
      taglineAr: settings.taglineAr,
      taglineEn: settings.taglineEn,
      supportEmail: settings.supportEmail,
      whatsappNumber: settings.whatsappNumber,
      facebookUrl: settings.facebookUrl,
      instagramUrl: settings.instagramUrl,
      tiktokUrl: settings.tiktokUrl,
      egpPerUsd: settings.egpPerUsd,
      addonsPricing: settings.addonsPricing,
      shippingZones: settings.shippingZones,
      intlShippingUsd: settings.intlShippingUsd,
      payments: settings.payments,
    },
  });
});

export default router;
