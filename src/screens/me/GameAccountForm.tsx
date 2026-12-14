import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Save } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';

import { ApiError, errorText } from '@/api/client';
import { gameAccountsApi } from '@/api/endpoints';
import type { CredentialType, GameAccount, GameAccountCategory } from '@/api/types';
import {
  ACCOUNT_CATEGORIES,
  getCategoryConfig,
  resolveAccountCategory,
} from '@/lib/gameAccounts';
import { haptic } from '@/lib/telegram';
import { Button } from '@/ui/Button';
import { toast } from '@/ui/Toast';

import './me.css';

function initialCategoryFor(
  account?: GameAccount,
  defaultCategory?: GameAccountCategory,
  credentialType?: CredentialType,
): GameAccountCategory {
  if (account) return resolveAccountCategory(account);
  if (defaultCategory) return defaultCategory;
  if (credentialType === 'supercell_id') return 'supercell';
  if (credentialType === 'player_id') return 'player_id';
  return 'epic_games';
}

export function GameAccountForm({
  account,
  credentialType,
  defaultCategory,
  allowedCategories,
  requireBackupCode = false,
  game,
  onSaved,
}: {
  account?: GameAccount;
  credentialType?: CredentialType;
  defaultCategory?: GameAccountCategory;
  allowedCategories?: GameAccountCategory[];
  /** True when adding a PSN account directly inside Checkout (PSN backup code is mandatory there). */
  requireBackupCode?: boolean;
  game?: string | null;
  onSaved: (account: GameAccount, submittedBackupCode?: string) => void;
}) {
  const queryClient = useQueryClient();
  const editing = Boolean(account);

  const [showAllCats, setShowAllCats] = useState(false);
  const [category, setCategory] = useState<GameAccountCategory>(() =>
    initialCategoryFor(account, defaultCategory, credentialType),
  );
  const [title, setTitle] = useState(account?.title ?? '');
  const [username, setUsername] = useState(account?.username ?? '');
  const [password, setPassword] = useState('');
  const [backupCode, setBackupCode] = useState('');
  const [twoFactorDisabled, setTwoFactorDisabled] = useState(Boolean(account?.twoFactorDisabled));
  const [reveal, setReveal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const visibleCategories = useMemo(() => {
    if (showAllCats || !allowedCategories || allowedCategories.length === 0) return ACCOUNT_CATEGORIES;
    const filtered = ACCOUNT_CATEGORIES.filter(c => allowedCategories.includes(c.key));
    return filtered.length > 0 ? filtered : ACCOUNT_CATEGORIES;
  }, [showAllCats, allowedCategories]);

  const catConfig = getCategoryConfig(category);

  const save = useMutation({
    mutationFn: () => {
      const cleanBackup = backupCode.trim();
      const data = {
        category,
        title: title.trim() || catConfig.defaultTitle,
        username: username.trim(),
        password: catConfig.needsPassword ? password || undefined : '',
        backupCode: catConfig.supportsBackupCode && cleanBackup ? cleanBackup : undefined,
        twoFactorDisabled: catConfig.requiresTwoFactorOff ? twoFactorDisabled : false,
        credentialType: catConfig.credentialType,
      };
      return account
        ? gameAccountsApi.update(account.id, data)
        : gameAccountsApi.create({ ...data, game: game ?? catConfig.defaultGame });
    },
    onSuccess: saved => {
      void queryClient.invalidateQueries({ queryKey: ['game-accounts'] });
      toast.success(editing ? 'اکانت به‌روز شد' : 'اکانت ذخیره شد');
      onSaved(saved, category === 'psn' && backupCode.trim() ? backupCode.trim() : undefined);
    },
    onError: error => {
      if (error instanceof ApiError && Object.keys(error.errors).length) {
        setErrors(
          Object.fromEntries(
            Object.entries(error.errors).map(([k, v]) => [k, Array.isArray(v) ? String(v[0]) : String(v)]),
          ),
        );
      } else toast.error(errorText(error));
    },
  });

  const needsPassword = catConfig.needsPassword && !(editing && account?.hasPassword);
  const needsBackupNow = category === 'psn' && requireBackupCode && !(editing && account?.hasBackupCode);
  const needsTwoFactorTick = catConfig.requiresTwoFactorOff && !twoFactorDisabled;

  const valid =
    username.trim().length >= 3 &&
    (!needsPassword || password.length >= 4) &&
    (!needsBackupNow || backupCode.trim().length >= 4) &&
    !needsTwoFactorTick;

  return (
    <form
      className="stack"
      style={{ '--gap': '14px' } as CSSProperties}
      onSubmit={e => {
        e.preventDefault();
        if (valid) save.mutate();
      }}
    >
      <div>
        <div className="section-head" style={{ marginBottom: 8 }}>
          <span className="field__label">دسته‌بندی / پلتفرم اکانت</span>
          {visibleCategories.length < ACCOUNT_CATEGORIES.length && (
            <button
              type="button"
              className="section-link"
              onClick={() => setShowAllCats(true)}
              style={{ fontSize: 11.5 }}
            >
              همه‌ی دسته‌بندی‌ها
            </button>
          )}
        </div>
        <div className="cat-grid" role="radiogroup" aria-label="دسته‌بندی اکانت">
          {visibleCategories.map(c => {
            const active = category === c.key;
            return (
              <button
                key={c.key}
                type="button"
                role="radio"
                aria-checked={active}
                className="cat-chip"
                style={{ '--cat-accent': c.accent } as CSSProperties}
                onClick={() => {
                  haptic.select();
                  setCategory(c.key);
                  setErrors({});
                  setTwoFactorDisabled(account && resolveAccountCategory(account) === c.key ? Boolean(account.twoFactorDisabled) : false);
                }}
              >
                <span className="cat-chip__icon">
                  <img src={c.icon} alt="" />
                </span>
                <span className="cat-chip__meta">
                  <strong>{c.shortLabel}</strong>
                  <small>{c.gameTag}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="acct-hint">
        <span>{catConfig.hint}</span>
        {catConfig.twoFactorGuideHref && (
          <Link to={catConfig.twoFactorGuideHref} className="acct-guide-link">
            {catConfig.twoFactorGuideLabel} ←
          </Link>
        )}
      </div>

      <label className="field">
        <span className="field__label">نام دلخواه (اختیاری)</span>
        <input
          className="input"
          placeholder={`مثلاً ${catConfig.defaultTitle}`}
          value={title}
          maxLength={60}
          onChange={e => setTitle(e.target.value)}
        />
      </label>

      <label className="field">
        <span className="field__label">{catConfig.usernameLabel}</span>
        <input
          className="input ltr"
          placeholder={catConfig.usernamePlaceholder}
          autoComplete="off"
          inputMode={catConfig.inputMode}
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        {errors.username && <span className="field__error">{errors.username}</span>}
      </label>

      {catConfig.needsPassword && (
        <label className="field">
          <span className="field__label">رمز عبور اکانت</span>
          <div style={{ position: 'relative' }}>
            <input
              className="input ltr"
              style={{ paddingLeft: 52 }}
              type={reveal ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder={editing && account?.hasPassword ? '••••••••' : undefined}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setReveal(r => !r)}
              aria-label={reveal ? 'پنهان کردن رمز' : 'نمایش رمز'}
              style={{ position: 'absolute', left: 16, top: 16, color: 'var(--muted)' }}
            >
              {reveal ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && <span className="field__error">{errors.password}</span>}
          <span className="text-xs muted">
            {editing && account?.hasPassword
              ? 'برای تغییر رمز، رمز جدید را بنویس؛ خالی بماند رمز قبلی حفظ می‌شود.'
              : 'رمز رمزنگاری‌شده نگهداری می‌شود و فقط برای تحویل سفارش استفاده می‌شود.'}
          </span>
        </label>
      )}

      {catConfig.supportsBackupCode && (
        <label className="field">
          <span className="field__label">
            {catConfig.backupCodeLabel}{' '}
            <small style={{ color: requireBackupCode ? 'var(--red-2)' : 'var(--amber)' }}>
              {requireBackupCode ? '(الزامی برای سفارش)' : '(اختیاری در پروفایل)'}
            </small>
          </span>
          <input
            className="input ltr"
            placeholder={
              editing && account?.hasBackupCode
                ? 'کد بکاپ ذخیره شده (برای تغییر کد جدید بنویس)'
                : catConfig.backupCodePlaceholder
            }
            autoComplete="off"
            value={backupCode}
            onChange={e => setBackupCode(e.target.value)}
          />
          {errors.backupCode && <span className="field__error">{errors.backupCode}</span>}
          <span className="text-xs muted">{catConfig.backupCodeHelp}</span>
        </label>
      )}

      {catConfig.requiresTwoFactorOff && (
        <label className="acct-check">
          <input
            type="checkbox"
            checked={twoFactorDisabled}
            onChange={e => {
              haptic.select();
              setTwoFactorDisabled(e.target.checked);
            }}
          />
          <span>{catConfig.twoFactorCheckLabel}</span>
        </label>
      )}
      {errors.twoFactorDisabled && <span className="field__error">{errors.twoFactorDisabled}</span>}

      <Button type="submit" size="lg" block disabled={!valid} loading={save.isPending} icon={<Save size={18} />}>
        {editing ? 'ذخیره‌ی تغییرات' : 'ذخیره‌ی اکانت'}
      </Button>
    </form>
  );
}
