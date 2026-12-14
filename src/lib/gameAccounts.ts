import type { CredentialType, GameAccount, GameAccountCategory } from '@/api/types';

export interface AccountCategoryConfig {
  key: GameAccountCategory;
  label: string;
  shortLabel: string;
  gameTag: string;
  icon: string;
  accent: string;
  defaultTitle: string;
  defaultGame: string | null;
  credentialType: CredentialType;
  usernameLabel: string;
  usernamePlaceholder: string;
  inputMode: 'email' | 'text';
  needsPassword: boolean;
  requiresTwoFactorOff: boolean;
  twoFactorCheckLabel?: string;
  twoFactorGuideHref?: string;
  twoFactorGuideLabel?: string;
  supportsBackupCode: boolean;
  backupCodeLabel?: string;
  backupCodePlaceholder?: string;
  backupCodeHelp?: string;
  hint: string;
}

export const ACCOUNT_CATEGORIES: AccountCategoryConfig[] = [
  {
    key: 'epic_games',
    label: 'اپیک گیمز (Epic Games)',
    shortLabel: 'Epic Games',
    gameTag: 'فورتنایت و اپیک',
    icon: '/images/categories/fortnite.webp',
    accent: '#00d4ff',
    defaultTitle: 'اکانت اپیک گیمز',
    defaultGame: 'fortnite',
    credentialType: 'email_password',
    usernameLabel: 'ایمیل اکانت اپیک گیمز',
    usernamePlaceholder: 'you@example.com',
    inputMode: 'email',
    needsPassword: true,
    requiresTwoFactorOff: true,
    twoFactorCheckLabel: 'مطمئن هستم تایید دومرحله‌ای (2FA) اکانت اپیک گیمز خاموش است',
    twoFactorGuideHref: '/guides/epic-games-2fa',
    twoFactorGuideLabel: 'آموزش خاموش کردن 2FA اپیک گیمز',
    supportsBackupCode: false,
    hint: 'برای تحویل سریع وی‌باکس و باندل‌های فورتنایت بدون معطلی کد، تایید دومرحله‌ای (2FA) اکانت اپیک باید موقتاً خاموش باشد.',
  },
  {
    key: 'psn',
    label: 'پلی‌استیشن (PSN)',
    shortLabel: 'PlayStation (PSN)',
    gameTag: 'کنسول PS4 / PS5',
    icon: '/ps.webp',
    accent: '#3b82f6',
    defaultTitle: 'اکانت پلی‌استیشن (PSN)',
    defaultGame: null,
    credentialType: 'email_password',
    usernameLabel: 'ایمیل اکانت پلی‌استیشن (Sign-In ID)',
    usernamePlaceholder: 'psn@example.com',
    inputMode: 'email',
    needsPassword: true,
    requiresTwoFactorOff: false,
    supportsBackupCode: true,
    backupCodeLabel: 'کد بکاپ دو مرحله‌ای (Backup Code)',
    backupCodePlaceholder: 'مثلاً 4K9P2M',
    backupCodeHelp:
      'از تنظیمات Security > 2-Step Verification > Backup Codes اکانت سونی قابل دریافت است. در پروفایل اختیاری و هنگام ثبت سفارش PSN اجباری است.',
    hint: 'برای ورود به اکانت پلی‌استیشن هنگام شارژ، ثبت حداقل یک کد بکاپ معتبر در زمان ثبت سفارش الزامی است.',
  },
  {
    key: 'xbox',
    label: 'ایکس‌باکس (Xbox)',
    shortLabel: 'Xbox',
    gameTag: 'اکانت مایکروسافت',
    icon: '/xbox.webp',
    accent: '#22c55e',
    defaultTitle: 'اکانت ایکس‌باکس',
    defaultGame: null,
    credentialType: 'email_password',
    usernameLabel: 'ایمیل مایکروسافت / ایکس‌باکس',
    usernamePlaceholder: 'xbox@outlook.com',
    inputMode: 'email',
    needsPassword: true,
    requiresTwoFactorOff: true,
    twoFactorCheckLabel: 'مطمئن هستم تایید دومرحله‌ای (2FA) اکانت مایکروسافت خاموش است',
    supportsBackupCode: false,
    hint: 'ایمیل و رمز اکانت مایکروسافت متصل به پروفایل Xbox را وارد کن و از خاموش بودن 2FA مطمئن شو.',
  },
  {
    key: 'activision',
    label: 'اکتیویژن (کالاف دیوتی)',
    shortLabel: 'Activision',
    gameTag: 'کالاف دیوتی موبایل',
    icon: '/images/categories/callof.webp',
    accent: '#ef4444',
    defaultTitle: 'اکانت اکتیویژن (CODM)',
    defaultGame: 'call-of-duty',
    credentialType: 'email_password',
    usernameLabel: 'ایمیل اکانت اکتیویژن (Activision)',
    usernamePlaceholder: 'codm@example.com',
    inputMode: 'email',
    needsPassword: true,
    requiresTwoFactorOff: false,
    supportsBackupCode: false,
    hint: 'ایمیل و رمز اکانت Activision متصل به بازی Call of Duty: Mobile را وارد کن.',
  },
  {
    key: 'riot_games',
    label: 'رایوت گیمز (ولورنت)',
    shortLabel: 'Riot Games',
    gameTag: 'ولورنت (Valorant)',
    icon: '/images/categories/valorant.webp',
    accent: '#ff4655',
    defaultTitle: 'اکانت رایوت گیمز',
    defaultGame: 'valorant',
    credentialType: 'email_password',
    usernameLabel: 'نام کاربری ورود به Riot (یا ایمیل)',
    usernamePlaceholder: 'riot_username',
    inputMode: 'text',
    needsPassword: true,
    requiresTwoFactorOff: false,
    supportsBackupCode: false,
    hint: 'نام کاربری ورود به کلاینت Riot Games (نه فقط Riot ID داخل بازی) و رمز عبور را وارد کن.',
  },
  {
    key: 'supercell',
    label: 'سوپرسل آیدی',
    shortLabel: 'Supercell ID',
    gameTag: 'کلش آف کلنز (بدون رمز)',
    icon: '/images/categories/clash.webp',
    accent: '#f59e0b',
    defaultTitle: 'آی‌دی سوپرسل',
    defaultGame: 'clash-of-clans',
    credentialType: 'supercell_id',
    usernameLabel: 'تگ بازیکن یا ایمیل Supercell ID',
    usernamePlaceholder: 'مثلاً #2PP99 یا ایمیل سوپرسل',
    inputMode: 'text',
    needsPassword: false,
    requiresTwoFactorOff: false,
    supportsBackupCode: false,
    hint: 'برای کلش آف کلنز نیازی به رمز جیمیل نیست؛ فقط تگ بازیکن یا Supercell ID کافی است.',
  },
  {
    key: 'player_id',
    label: 'آیدی بازیکن (UID)',
    shortLabel: 'Player ID',
    gameTag: 'پابجی و UID (بدون رمز)',
    icon: '/clay/joystick.webp',
    accent: '#a78bfa',
    defaultTitle: 'آیدی بازیکن (UID)',
    defaultGame: 'pubg',
    credentialType: 'player_id',
    usernameLabel: 'آیدی عددی بازیکن (Player ID / UID)',
    usernamePlaceholder: '5123456789',
    inputMode: 'text',
    needsPassword: false,
    requiresTwoFactorOff: false,
    supportsBackupCode: false,
    hint: 'شارژ مستقیم با شناسه بازیکن (UID) بدون نیاز به ایمیل و رمز عبور.',
  },
  {
    key: 'other',
    label: 'سایر اکانت‌ها',
    shortLabel: 'سایر اکانت‌ها',
    gameTag: 'EA FC، استیم و...',
    icon: '/clay/video-game.webp',
    accent: '#94a3b8',
    defaultTitle: 'اکانت بازی',
    defaultGame: null,
    credentialType: 'email_password',
    usernameLabel: 'ایمیل یا نام کاربری اکانت',
    usernamePlaceholder: 'you@example.com',
    inputMode: 'email',
    needsPassword: true,
    requiresTwoFactorOff: false,
    supportsBackupCode: false,
    hint: 'رمز عبور رمزنگاری‌شده نگهداری می‌شود و فقط برای تحویل سفارش استفاده خواهد شد.',
  },
];

export const ACCOUNT_CATEGORY_MAP: Record<GameAccountCategory, AccountCategoryConfig> = Object.fromEntries(
  ACCOUNT_CATEGORIES.map(c => [c.key, c]),
) as Record<GameAccountCategory, AccountCategoryConfig>;

export function resolveAccountCategory(
  account?: Pick<GameAccount, 'category' | 'title' | 'hasPassword' | 'game'> | null,
): GameAccountCategory {
  if (!account) return 'other';
  if (account.category && ACCOUNT_CATEGORY_MAP[account.category]) return account.category;
  const title = account.title || '';
  const lower = title.toLowerCase();
  if (account.game === 'clash-of-clans' || title.includes('سوپرسل') || lower.includes('supercell')) return 'supercell';
  if (account.game === 'pubg' || !account.hasPassword) return 'player_id';
  if (lower.includes('psn') || lower.includes('playstation') || title.includes('پلی‌استیشن') || title.includes('پلی استیشن'))
    return 'psn';
  if (lower.includes('xbox') || title.includes('ایکس‌باکس') || title.includes('ایکس باکس')) return 'xbox';
  if (account.game === 'fortnite' || lower.includes('epic') || title.includes('اپیک')) return 'epic_games';
  if (account.game === 'call-of-duty' || lower.includes('activision') || title.includes('اکتیویژن') || title.includes('کالاف'))
    return 'activision';
  if (account.game === 'valorant' || lower.includes('riot') || title.includes('رایوت') || title.includes('ولورنت'))
    return 'riot_games';
  return 'other';
}

export function getCategoryConfig(category?: GameAccountCategory | string | null): AccountCategoryConfig {
  if (category && category in ACCOUNT_CATEGORY_MAP) {
    return ACCOUNT_CATEGORY_MAP[category as GameAccountCategory];
  }
  return ACCOUNT_CATEGORY_MAP.other;
}

export interface CartAccountItemHint {
  productSlug: string;
  requiresGameAccount: boolean;
  credentialType?: CredentialType;
  game?: string | null;
}

function categoriesForProduct(item: CartAccountItemHint): GameAccountCategory[] {
  const slug = item.productSlug.toLowerCase();
  const game = (item.game || '').toLowerCase();

  if (item.credentialType === 'supercell_id' || game === 'clash-of-clans' || slug.startsWith('clash-of-clans')) {
    return ['supercell'];
  }
  if (item.credentialType === 'player_id' || game === 'pubg' || slug.startsWith('pubg')) {
    return ['player_id'];
  }
  if (game === 'fortnite' || slug.startsWith('fortnite')) {
    return ['epic_games', 'psn', 'xbox'];
  }
  if (game === 'call-of-duty' || slug.startsWith('cod')) {
    return ['activision'];
  }
  if (game === 'valorant' || slug.startsWith('valorant')) {
    return ['riot_games', 'psn', 'xbox'];
  }
  if (game === 'ea-fc' || slug.startsWith('ea-fc')) {
    return ['psn', 'xbox', 'other'];
  }
  return ['epic_games', 'psn', 'xbox', 'activision', 'riot_games', 'other'];
}

export function resolveCheckoutAccountContext(items: CartAccountItemHint[]) {
  const active = items.filter(i => i.requiresGameAccount);
  if (active.length === 0) {
    return {
      recommended: ACCOUNT_CATEGORIES.map(c => c.key),
      defaultCategory: 'epic_games' as GameAccountCategory,
      isIdOnly: false,
    };
  }
  const union: GameAccountCategory[] = [];
  for (const item of active) {
    for (const cat of categoriesForProduct(item)) {
      if (!union.includes(cat)) union.push(cat);
    }
  }
  const defaultCategory = union[0] ?? 'other';
  const isIdOnly = union.length > 0 && union.every(c => c === 'supercell' || c === 'player_id');
  return { recommended: union, defaultCategory, isIdOnly };
}

export function isAccountCompatibleWithCheckout(
  account: GameAccount,
  recommended: GameAccountCategory[],
  isIdOnly: boolean,
): boolean {
  const cat = resolveAccountCategory(account);
  if (recommended.includes(cat)) return true;
  if (!isIdOnly && cat === 'other' && account.hasPassword) return true;
  return false;
}
