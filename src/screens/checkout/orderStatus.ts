import { Ban, CircleCheck, Clock, CreditCard, Loader, RotateCcw, type LucideIcon } from 'lucide-react';

import type { OrderStatus } from '@/api/types';
import type { Icon3DName } from '@/ui/Icon3D';

export interface OrderStatusMeta {
  label: string;
  tone: string;
  icon: LucideIcon;
  stickerSrc: string;
  clay: Icon3DName;
  text: string;
}

export const ORDER_STATUS: Record<OrderStatus, OrderStatusMeta> = {
  pending_payment: {
    label: 'در انتظار پرداخت',
    tone: '#ffb547',
    icon: Clock,
    stickerSrc: '/stickers/order-pending.webp',
    clay: 'hourglass-not-done',
    text: 'پرداخت هنوز تأیید نشده است.',
  },
  paid: {
    label: 'سفارش تأیید شد',
    tone: '#3ddc84',
    icon: CreditCard,
    stickerSrc: '/stickers/order-confirmed.webp',
    clay: 'check-mark-button',
    text: 'سفارش شما با موفقیت تأیید شد و در صف تحویل قرار گرفت.',
  },
  processing: {
    label: 'تأیید شده · در حال انجام',
    tone: '#a78bfa',
    icon: Loader,
    stickerSrc: '/stickers/order-processing.webp',
    clay: 'rocket',
    text: 'سفارش شما تأیید شد و همکاران ما در حال انجام و شارژ آن هستند.',
  },
  completed: {
    label: 'تحویل شد',
    tone: '#3ddc84',
    icon: CircleCheck,
    stickerSrc: '/stickers/order-completed.webp',
    clay: 'party-popper',
    text: 'سفارش با موفقیت تحویل شد. بازی خوبی داشته باشی!',
  },
  cancelled: {
    label: 'لغو شده',
    tone: '#c98d92',
    icon: Ban,
    stickerSrc: '/stickers/order-cancelled.webp',
    clay: 'cross-mark',
    text: 'این سفارش لغو شده است.',
  },
  failed: {
    label: 'ناموفق',
    tone: '#ff8a80',
    icon: Ban,
    stickerSrc: '/stickers/order-cancelled.webp',
    clay: 'cross-mark',
    text: 'پرداخت ناموفق بود. مبلغ کسرشده طی ۷۲ ساعت برمی‌گردد.',
  },
  refunded: {
    label: 'بازپرداخت شد',
    tone: '#4cc3ff',
    icon: RotateCcw,
    stickerSrc: '/stickers/order-refunded.webp',
    clay: 'money-bag',
    text: 'مبلغ این سفارش به کیف پول برگشت داده شد.',
  },
};
