const ORDER_STATUS_AR: Record<string, string> = {
  NEW: 'جديد',
  CONFIRMED: 'مؤكد',
  SHIPPED: 'تم الشحن',
  DELIVERED: 'تم التسليم',
  CANCELLED: 'ملغى',
};
export const orderStatusLabel = (status: string) => ORDER_STATUS_AR[status] ?? status;
