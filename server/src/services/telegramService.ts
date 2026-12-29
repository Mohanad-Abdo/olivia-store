import { env } from '../config/env.js';
import { IOrder } from '../models/Order.js';
import { ISettings } from '../models/Settings.js';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  htmlText: string
): Promise<{ ok: boolean; error?: string }> {
  if (!botToken || !chatId) {
    return { ok: false, error: 'Telegram bot token or chat ID is missing' };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const data = (await response.json()) as { ok?: boolean; description?: string };
    if (!response.ok || !data.ok) {
      return { ok: false, error: data.description || `HTTP ${response.status}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Telegram request failed',
    };
  }
}

export async function sendTelegramOrderAlert(order: IOrder, settings: ISettings): Promise<void> {
  if (!settings.telegram?.enabled) return;

  const botToken = settings.telegram.botToken || env.telegramBotToken;
  const chatId = settings.telegram.chatId || env.telegramChatId;
  if (!botToken || !chatId) return;

  const currencyLabel = order.currency;
  const paymentLabels: Record<string, string> = {
    vodafone_cash: 'Vodafone Cash',
    ewallet: 'E-Wallet',
    instapay: 'InstaPay',
    bank_transfer: 'Egyptian Bank Transfer',
    cod: 'Cash on Delivery',
    intl_bank_transfer: 'International Bank Transfer (IBAN/SWIFT)',
  };

  const addonTags: string[] = [];
  if (order.addons.expressDelivery) addonTags.push('⚡ Express (6-12h)');
  if (order.addons.luxuryGiftBox) addonTags.push('🎁 Luxury Gift Box');
  if (order.addons.oliveWoodDipper) addonTags.push('🍯 Olive-Wood Dipper');

  const itemsText = order.items
    .map(
      (item) =>
        `• <b>${escapeHtml(item.nameAr)}</b> (${escapeHtml(item.variantLabelAr)}) × ${item.quantity} — ${item.lineTotal.toLocaleString()} ${currencyLabel}`
    )
    .join('\n');

  const lines = [
    order.isExpress
      ? '🚨 <b>URGENT EXPRESS ORDER (6–12H)</b> 🚨'
      : '🍯 <b>New Olivia Order Received</b>',
    `<b>Order:</b> #${escapeHtml(order.orderNumber)}`,
    `<b>Customer:</b> ${escapeHtml(order.customerName)}`,
    `<b>Phone:</b> ${escapeHtml(order.customerPhone)}`,
    `<b>Location:</b> ${escapeHtml(order.shippingAddress.governorate)} — ${escapeHtml(order.shippingAddress.street)}`,
    '',
    '<b>Items:</b>',
    itemsText,
    '',
    addonTags.length ? `<b>Add-ons:</b> ${escapeHtml(addonTags.join(' | '))}` : '',
    order.discountTotal > 0
      ? `<b>Discount:</b> -${order.discountTotal.toLocaleString()} ${currencyLabel}${order.discountCode ? ` (${escapeHtml(order.discountCode)})` : ''}`
      : '',
    `<b>Shipping:</b> ${order.shippingFee.toLocaleString()} ${currencyLabel}`,
    `<b>Total:</b> <b>${order.total.toLocaleString()} ${currencyLabel}</b>`,
    `<b>Payment:</b> ${escapeHtml(paymentLabels[order.paymentMethod] || order.paymentMethod)}${order.paymentProofUrl ? ' (Receipt Attached ✅)' : ''}`,
  ].filter(Boolean);

  await sendTelegramMessage(botToken, chatId, lines.join('\n'));
}
