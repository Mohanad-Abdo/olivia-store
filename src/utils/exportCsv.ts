import { Order } from '../types';

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportOrdersToCsv(orders: Order[], filename?: string): void {
  const today = new Date().toISOString().slice(0, 10);
  const targetName = filename || `olivia-orders-${today}.csv`;

  const headers = [
    'Order Number',
    'Date',
    'Express (6-12h)',
    'Status',
    'Customer Name',
    'Customer Phone',
    'Customer Email',
    'Governorate',
    'Street Address',
    'Items',
    'Add-ons',
    'Currency',
    'Subtotal',
    'Discount',
    'Add-ons Total',
    'Shipping',
    'Total',
    'Payment Method',
  ];

  const rows = orders.map((order) => {
    const itemsSummary = order.items
      .map((item) => `${item.nameEn} (${item.variantLabelEn}) x${item.quantity}`)
      .join(' | ');

    const addonsList: string[] = [];
    if (order.addons.expressDelivery) addonsList.push('Express 6-12h');
    if (order.addons.luxuryGiftBox) addonsList.push('Luxury Gift Box');
    if (order.addons.oliveWoodDipper) addonsList.push('Olive-Wood Dipper');

    return [
      order.orderNumber,
      new Date(order.createdAt).toISOString(),
      order.isExpress ? 'YES' : 'NO',
      order.status,
      order.customerName,
      order.customerPhone,
      order.customerEmail,
      order.shippingAddress.governorate,
      `${order.shippingAddress.street} ${order.shippingAddress.city}`.trim(),
      itemsSummary,
      addonsList.join(' + ') || 'None',
      order.currency,
      order.subtotal,
      order.discountTotal,
      order.addonsTotal,
      order.shippingFee,
      order.total,
      order.paymentMethod,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // UTF-8 BOM ensures Excel reads Arabic names & addresses cleanly
  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = targetName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
