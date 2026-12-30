import mongoose, { Document, Schema } from 'mongoose';

export interface IShippingZone {
  id: string;
  nameAr: string;
  nameEn: string;
  feeEgp: number;
  governorates: string[];
}

export interface ISettings extends Document {
  key: string;
  brandNameAr: string;
  brandNameEn: string;
  taglineAr: string;
  taglineEn: string;
  supportEmail: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  egpPerUsd: number;
  addonsPricing: {
    expressEgp: number;
    expressUsd: number;
    giftBoxEgp: number;
    giftBoxUsd: number;
    dipperEgp: number;
    dipperUsd: number;
  };
  shippingZones: IShippingZone[];
  intlShippingUsd: number;
  payments: {
    vodafoneCash: {
      enabled: boolean;
      number: string;
      accountName: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    ewallets: {
      enabled: boolean;
      number: string;
      accountName?: string;
      providerNoteAr: string;
      providerNoteEn: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    instapay: {
      enabled: boolean;
      handle: string;
      link: string;
      accountName: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    localBank: {
      enabled: boolean;
      bankNameAr: string;
      bankNameEn: string;
      accountName: string;
      accountNumber: string;
      iban: string;
      instructionsAr: string;
      instructionsEn: string;
    };
    cod: {
      enabled: boolean;
      instructionsAr: string;
      instructionsEn: string;
    };
    intlBank: {
      enabled: boolean;
      bankName: string;
      accountName: string;
      iban: string;
      swift: string;
      bankCountry?: string;
      accountCurrency?: string;
      instructionsAr: string;
      instructionsEn: string;
    };
  };
  whatsappTemplates: {
    orderConfirmedAr: string;
    orderConfirmedEn: string;
    orderReadyAr: string;
    orderReadyEn: string;
    orderDeliveredAr: string;
    orderDeliveredEn: string;
    orderRejectedAr?: string;
    orderRejectedEn?: string;
  };
  telegram: {
    enabled: boolean;
    botToken: string;
    chatId: string;
  };
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    key: { type: String, required: true, unique: true, default: 'olivia_global' },
    brandNameAr: { type: String, default: 'أوليفيا' },
    brandNameEn: { type: String, default: 'Olivia' },
    taglineAr: { type: String, default: 'نقاء الطبيعة في كل قطرة' },
    taglineEn: { type: String, default: 'Pure Harvest, Crafted with Care.' },
    supportEmail: { type: String, default: 'hello@olivia-store.net' },
    whatsappNumber: { type: String, default: '+201017865543' },
    facebookUrl: { type: String, default: 'https://www.facebook.com/profile.php?id=61575856919357' },
    instagramUrl: { type: String, default: '' },
    tiktokUrl: { type: String, default: '' },
    egpPerUsd: { type: Number, default: 50 },
    addonsPricing: {
      expressEgp: { type: Number, default: 95 },
      expressUsd: { type: Number, default: 5 },
      giftBoxEgp: { type: Number, default: 120 },
      giftBoxUsd: { type: Number, default: 4 },
      dipperEgp: { type: Number, default: 75 },
      dipperUsd: { type: Number, default: 3 },
    },
    shippingZones: [
      {
        id: { type: String, required: true },
        nameAr: { type: String, required: true },
        nameEn: { type: String, required: true },
        feeEgp: { type: Number, required: true },
        governorates: [{ type: String }],
        _id: false,
      },
    ],
    intlShippingUsd: { type: Number, default: 28 },
    payments: {
      vodafoneCash: {
        enabled: { type: Boolean, default: true },
        number: { type: String, default: '01017865543' },
        accountName: { type: String, default: 'Olivia Honey Store' },
        instructionsAr: {
          type: String,
          default: 'قم بالتحويل عبر محفظة فودافون كاش إلى الرقم الموضح ثم ارفع صورة إيصال التحويل.',
        },
        instructionsEn: {
          type: String,
          default: 'Transfer via Vodafone Cash to the number above and upload the receipt screenshot.',
        },
      },
      ewallets: {
        enabled: { type: Boolean, default: true },
        number: { type: String, default: '01017865543' },
        accountName: { type: String, default: 'Olivia Honey Store' },
        providerNoteAr: { type: String, default: 'اتصالات كاش / أورنج كاش / WE Pay' },
        providerNoteEn: { type: String, default: 'Etisalat Cash / Orange Cash / WE Pay' },
        instructionsAr: {
          type: String,
          default: 'متاح التحويل من أي محفظة إلكترونية في مصر إلى نفس الرقم مع رفع صورة التأكيد.',
        },
        instructionsEn: {
          type: String,
          default: 'Send from any Egyptian mobile wallet to this number and attach your screenshot.',
        },
      },
      instapay: {
        enabled: { type: Boolean, default: true },
        handle: { type: String, default: 'oliviastore@instapay' },
        link: { type: String, default: '' },
        accountName: { type: String, default: 'Olivia Natural Store' },
        instructionsAr: {
          type: String,
          default: 'حوّل عبر تطبيق إنستا باي إلى عنوان الدفع الموضح وأرفق لقطة شاشة للتحويل.',
        },
        instructionsEn: {
          type: String,
          default: 'Transfer via InstaPay to the IPA address above and upload the confirmation screenshot.',
        },
      },
      localBank: {
        enabled: { type: Boolean, default: true },
        bankNameAr: { type: String, default: 'بنك مصر / البنك الأهلي المصري' },
        bankNameEn: { type: String, default: 'Banque Misr / National Bank of Egypt' },
        accountName: { type: String, default: 'Olivia Pure Harvest Co.' },
        accountNumber: { type: String, default: '1040-0019-8472-0001' },
        iban: { type: String, default: 'EG38000201040001984720001' },
        instructionsAr: {
          type: String,
          default: 'حوّل قيمة الطلب إلى رقم الحساب البنكي أو الـ IBAN ثم ارفع صورة إيصال التحويل.',
        },
        instructionsEn: {
          type: String,
          default: 'Wire the order total to the local bank account or IBAN above and upload the receipt.',
        },
      },
      cod: {
        enabled: { type: Boolean, default: true },
        instructionsAr: {
          type: String,
          default: 'ادفع نقدًا للمندوب عند استلام طلبك وفحصه.',
        },
        instructionsEn: {
          type: String,
          default: 'Pay in cash directly to the courier upon receiving your order.',
        },
      },
      intlBank: {
        enabled: { type: Boolean, default: true },
        bankName: { type: String, default: 'Commercial International Bank (CIB Egypt)' },
        accountName: { type: String, default: 'Olivia Pure Harvest Co.' },
        iban: { type: String, default: 'EG620010015500000100048291002' },
        swift: { type: String, default: 'CIBEEGCX' },
        bankCountry: { type: String, default: 'Egypt' },
        accountCurrency: { type: String, default: 'USD' },
        instructionsAr: {
          type: String,
          default: 'للطلبات الدولية بالدولار: التحويل متاح حصريًا عبر التحويل البنكي الدولي IBAN / SWIFT مع إرفاق إيصال السويفت.',
        },
        instructionsEn: {
          type: String,
          default: 'For USD international orders, payment is accepted exclusively via IBAN / SWIFT wire transfer.',
        },
      },
    },
    whatsappTemplates: {
      orderConfirmedAr: {
        type: String,
        default:
          'أهلاً {customerName} 🍯\nتم تأكيد طلبك رقم #{orderNumber} من متجر أوليفيا بقيمة {total}.',
      },
      orderConfirmedEn: {
        type: String,
        default:
          'Hello {customerName} 🍯\nYour Olivia Store order #{orderNumber} ({total}) has been confirmed!',
      },
      orderReadyAr: {
        type: String,
        default:
          'أهلاً {customerName} ✨\nطلبك #{orderNumber} من أوليفيا جاهز الآن وفي طريقه إليك ({eta}).',
      },
      orderReadyEn: {
        type: String,
        default:
          'Hello {customerName} ✨\nYour Olivia Store order #{orderNumber} is ready and on its way ({eta}).',
      },
      orderDeliveredAr: {
        type: String,
        default:
          'شكراً لاختيارك أوليفيا، {customerName} 🍯\nنتمنى لك تجربة ممتازة مع طلبك #{orderNumber}.',
      },
      orderDeliveredEn: {
        type: String,
        default:
          'Thank you for choosing Olivia Store, {customerName} 🍯\nWe hope you enjoy your order #{orderNumber}.',
      },
      orderRejectedAr: {
        type: String,
        default:
          'أهلاً {customerName}، لم نتمكن من تأكيد إيصال التحويل للطلب #{orderNumber} من أوليفيا. يرجى الرد بصورة أوضح لنتمكن من مساعدتك فوراً.',
      },
      orderRejectedEn: {
        type: String,
        default:
          'Hello {customerName}, we could not verify the payment proof for order #{orderNumber} at Olivia Store. Please reply with a clearer screenshot so our team can assist you immediately.',
      },
    },
    telegram: {
      enabled: { type: Boolean, default: true },
      botToken: { type: String, default: '' },
      chatId: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const Settings = mongoose.model<ISettings>('Settings', settingsSchema);
