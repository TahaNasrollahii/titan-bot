import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Gamepad2, Lock, Plus } from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router';

import { errorText } from '@/api/client';
import { gameAccountsApi, ordersApi } from '@/api/endpoints';
import type { PaymentMethod } from '@/api/types';
import { faDigits, toman } from '@/lib/format';
import {
  getCategoryConfig,
  isAccountCompatibleWithCheckout,
  resolveAccountCategory,
  resolveCheckoutAccountContext,
} from '@/lib/gameAccounts';
import { keys, useCart, useWallet } from '@/lib/queries';
import { haptic, openExternal } from '@/lib/telegram';
import { Button } from '@/ui/Button';
import { Empty } from '@/ui/Empty';
import { Icon3D } from '@/ui/Icon3D';
import { Img } from '@/ui/Img';
import { Screen } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { SkeletonList } from '@/ui/Skeleton';
import { toast } from '@/ui/Toast';

import { GameAccountForm } from '../me/GameAccountForm';
import './checkout.css';

export default function Checkout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const cart = useCart();
  const wallet = useWallet();
  const accounts = useQuery({
    queryKey: ['game-accounts'],
    queryFn: gameAccountsApi.list,
    enabled: Boolean(cart.data?.requiresGameAccount),
  });

  const [method, setMethod] = useState<PaymentMethod>('gateway');
  const [account, setAccount] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [psnBackupCode, setPsnBackupCode] = useState('');
  const [confirmSavedPsnBackup, setConfirmSavedPsnBackup] = useState(false);

  const checkoutCtx = useMemo(
    () =>
      resolveCheckoutAccountContext(
        (cart.data?.items ?? []).map(i => ({
          productSlug: i.product.slug,
          requiresGameAccount: i.product.requiresGameAccount,
          credentialType: i.product.credentialType,
          game: i.product.game ?? null,
        })),
      ),
    [cart.data?.items],
  );

  const matchingAccounts = useMemo(
    () =>
      (accounts.data ?? []).filter(a =>
        isAccountCompatibleWithCheckout(a, checkoutCtx.recommended, checkoutCtx.isIdOnly),
      ),
    [accounts.data, checkoutCtx.recommended, checkoutCtx.isIdOnly],
  );

  const total = cart.data?.total ?? 0;
  const balance = wallet.data?.balance ?? 0;
  const walletEnough = balance >= total;

  // Prefer the wallet when it covers the order, and preselect the first compatible game account.
  useEffect(() => {
    if (wallet.data && cart.data && walletEnough) setMethod('wallet');
  }, [wallet.data, cart.data, walletEnough]);

  useEffect(() => {
    if (matchingAccounts.length === 0) {
      if (account !== null) setAccount(null);
      return;
    }
    if (account === null || !matchingAccounts.some(a => a.id === account)) {
      setAccount(matchingAccounts[0].id);
    }
  }, [matchingAccounts, account]);

  const selectedAccount = useMemo(
    () => matchingAccounts.find(a => a.id === account) ?? null,
    [matchingAccounts, account],
  );
  const selectedCategory = selectedAccount ? resolveAccountCategory(selectedAccount) : null;

  const psnBackupReady =
    selectedCategory !== 'psn' ||
    psnBackupCode.trim().length >= 4 ||
    Boolean(selectedAccount?.hasBackupCode && confirmSavedPsnBackup);

  const pay = useMutation({
    mutationFn: () =>
      ordersApi.checkout(
        method,
        cart.data?.requiresGameAccount ? account : null,
        cart.data?.requiresGameAccount && psnBackupCode.trim() ? psnBackupCode.trim() : undefined,
      ),
    onSuccess: ({ order, paymentUrl }) => {
      void queryClient.invalidateQueries({ queryKey: keys.cart });
      void queryClient.invalidateQueries({ queryKey: keys.wallet });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      void queryClient.invalidateQueries({ queryKey: ['game-accounts'] });
      if (paymentUrl) {
        openExternal(paymentUrl);
        navigate(`/orders/${order.number}?pay=1`, { replace: true });
      } else {
        haptic.success();
        navigate(`/orders/${order.number}?new=1`, { replace: true });
      }
    },
    onError: error => toast.error(errorText(error)),
  });

  if (cart.data && cart.data.items.length === 0 && !pay.isSuccess)
    return (
      <Screen title="تسویه حساب" fallback="/cart" noTabs>
        <Empty
          icon={<Icon3D name="shopping-cart" size={52} />}
          title="سبد خرید خالی است"
          action={
            <Link to="/store" className="btn btn--primary btn--sm">
              فروشگاه
            </Link>
          }
        />
      </Screen>
    );

  const needsAccount = Boolean(cart.data?.requiresGameAccount);
  const ready =
    cart.data &&
    (!needsAccount || (account !== null && psnBackupReady)) &&
    (method === 'gateway' || walletEnough);

  const handlePayClick = () => {
    if (needsAccount && account === null) {
      toast.error('ابتدا اکانت بازی را اضافه یا انتخاب کن');
      setAdding(true);
      return;
    }
    if (needsAccount && selectedCategory === 'psn' && !psnBackupReady) {
      toast.error(
        selectedAccount?.hasBackupCode
          ? 'کد بکاپ ذخیره‌شده PSN را تایید کن یا کد جدید بنویس'
          : 'وارد کردن کد بکاپ برای سفارش پلی‌استیشن الزامی است',
      );
      return;
    }
    pay.mutate();
  };

  return (
    <Screen title="تسویه حساب" fallback="/cart" noTabs>
      {!cart.data ? (
        <SkeletonList count={3} h={90} />
      ) : (
        <div className="stack" style={{ '--gap': '22px' } as CSSProperties}>
          <section>
            <h2 className="pd__label">سفارش شما</h2>
            <div className="list">
              {cart.data.items.map(item => (
                <div key={item.id} className="list-row">
                  <Img src={item.product.image} alt="" contain style={{ width: 44, height: 44, borderRadius: 12 }} />
                  <div className="list-row__body">
                    <div className="list-row__title">{item.product.title}</div>
                    <div className="list-row__sub">
                      {item.variant?.label ? `${item.variant.label} · ` : ''}
                      {faDigits(item.quantity)} عدد
                    </div>
                  </div>
                  <span className="num text-sm" style={{ fontWeight: 800 }}>
                    {toman(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {needsAccount && (
            <section>
              <div className="section-head">
                <h2 className="pd__label" style={{ margin: 0 }}>
                  <Gamepad2 size={18} style={{ display: 'inline', verticalAlign: -3 }} /> اکانت بازی برای تحویل
                </h2>
                <button className="section-link" onClick={() => setAdding(true)}>
                  <Plus size={16} /> اکانت جدید
                </button>
              </div>
              {!accounts.data ? (
                <SkeletonList count={1} h={64} />
              ) : matchingAccounts.length === 0 ? (
                <button className="pick pick--empty" onClick={() => setAdding(true)}>
                  <Plus size={20} /> اکانت متناسب با این سفارش را اضافه کن
                </button>
              ) : (
                <>
                  <div className="stack" role="radiogroup" style={{ '--gap': '8px' } as CSSProperties}>
                    {matchingAccounts.map(a => {
                      const catKey = resolveAccountCategory(a);
                      const cat = getCategoryConfig(catKey);
                      return (
                        <button
                          key={a.id}
                          role="radio"
                          aria-checked={account === a.id}
                          className="pick"
                          onClick={() => {
                            haptic.select();
                            setAccount(a.id);
                            setPsnBackupCode('');
                            setConfirmSavedPsnBackup(false);
                          }}
                        >
                          <span className="pick__radio" />
                          <span className="pick__icon" style={{ background: 'rgba(0,0,0,0.3)', padding: 6 }}>
                            <img src={cat.icon} alt="" style={{ width: 24, height: 24, objectFit: 'contain' }} />
                          </span>
                          <span className="pick__body">
                            <strong>
                              {a.title} · <small style={{ fontWeight: 700, opacity: 0.85 }}>{cat.shortLabel}</small>
                            </strong>
                            <span className="ltr">{a.username}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* PSN Backup Code Mandatory Box at Checkout */}
                  {selectedAccount && selectedCategory === 'psn' && (
                    <div className="psn-box">
                      <div className="psn-box__head">
                        <img src="/ps.webp" alt="" />
                        <span>
                          {selectedAccount.hasBackupCode
                            ? 'تأیید کد بکاپ پلی‌استیشن (PSN)'
                            : 'کد بکاپ پلی‌استیشن (الزامی برای سفارش)'}
                        </span>
                      </div>
                      {selectedAccount.hasBackupCode ? (
                        <>
                          <p>
                            یک کد بکاپ روی این اکانت ذخیره شده است. معتبر و مصرف‌نشده بودن آن را تأیید کن یا کد جدید بنویس:
                          </p>
                          <label className="psn-check">
                            <input
                              type="checkbox"
                              checked={confirmSavedPsnBackup}
                              onChange={e => {
                                haptic.select();
                                setConfirmSavedPsnBackup(e.target.checked);
                              }}
                            />
                            <span>تأیید می‌کنم کد بکاپ ذخیره‌شده معتبر و مصرف‌نشده است</span>
                          </label>
                          <input
                            className="input ltr"
                            placeholder="یا کد بکاپ جدید وارد کن (مثلاً 4K9P2M)"
                            value={psnBackupCode}
                            onChange={e => setPsnBackupCode(e.target.value)}
                          />
                        </>
                      ) : (
                        <>
                          <p>
                            برای ورود به اکانت پلی‌استیشن بدون معطلی، وارد کردن یک کد بکاپ دو مرحله‌ای (Backup Code) الزامی است:
                          </p>
                          <input
                            className="input ltr"
                            placeholder="کد بکاپ PSN (مثلاً 4K9P2M)"
                            value={psnBackupCode}
                            onChange={e => setPsnBackupCode(e.target.value)}
                          />
                        </>
                      )}
                    </div>
                  )}

                  {/* Quick 2FA reminder for saved Epic Games / Xbox accounts */}
                  {selectedAccount && (selectedCategory === 'epic_games' || selectedCategory === 'xbox') && (
                    <p className="pick-note" style={{ flexWrap: 'wrap' }}>
                      <span>
                        یادآوری: مطمئن شو تأیید دومرحله‌ای (2FA) اکانت{' '}
                        {selectedCategory === 'epic_games' ? 'اپیک گیمز' : 'ایکس‌باکس'} خاموش باشد.
                      </span>
                      {selectedCategory === 'epic_games' && (
                        <Link to="/guides/epic-games-2fa" style={{ color: 'var(--blue)', fontWeight: 800 }}>
                          <u>آموزش خاموش کردن 2FA</u>
                        </Link>
                      )}
                    </p>
                  )}
                </>
              )}
            </section>
          )}

          <section>
            <h2 className="pd__label">روش پرداخت</h2>
            <div className="stack" role="radiogroup" style={{ '--gap': '8px' } as CSSProperties}>
              <button
                role="radio"
                aria-checked={method === 'wallet'}
                className="pick"
                disabled={!wallet.data}
                onClick={() => {
                  haptic.select();
                  setMethod('wallet');
                }}
              >
                <span className="pick__radio" />
                <span className="pick__icon">
                  <Icon3D name="money-bag" size={28} />
                </span>
                <span className="pick__body">
                  <strong>کیف پول تایتان</strong>
                  <span className="num">موجودی: {wallet.data ? toman(balance) : '…'}</span>
                </span>
                {wallet.data && !walletEnough && <span className="badge badge--amber">ناکافی</span>}
              </button>
              <button
                role="radio"
                aria-checked={method === 'gateway'}
                className="pick"
                onClick={() => {
                  haptic.select();
                  setMethod('gateway');
                }}
              >
                <span className="pick__radio" />
                <span className="pick__icon">
                  <Icon3D name="credit-card" size={28} />
                </span>
                <span className="pick__body">
                  <strong>درگاه بانکی</strong>
                  <span>پرداخت با همه‌ی کارت‌های عضو شتاب</span>
                </span>
              </button>
            </div>
            {method === 'wallet' && wallet.data && !walletEnough && (
              <Link to={`/wallet?topup=${total - balance}`} className="pick-note">
                {toman(total - balance)} کم داری؛ <u>کیف پولت را شارژ کن</u>
              </Link>
            )}
            {method === 'gateway' && (
              <p className="pick-note muted">
                <Lock size={14} /> درگاه در مرورگر باز می‌شود و بعد از پرداخت به همین‌جا برمی‌گردی.
              </p>
            )}
          </section>

          <div className="summary card card--pad">
            <div>
              <span>جمع کل</span>
              <span className="num">{toman(cart.data.subtotal)}</span>
            </div>
            {cart.data.discount > 0 && (
              <div className="summary__discount">
                <span>تخفیف</span>
                <span className="num">− {toman(cart.data.discount)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="action-bar">
        <div className="action-bar__total">
          <small>قابل پرداخت</small>
          <strong className="num">{toman(total)}</strong>
        </div>
        <div className="spacer" />
        <Button
          size="lg"
          disabled={!ready}
          loading={pay.isPending}
          onClick={handlePayClick}
          icon={<Lock size={18} />}
        >
          پرداخت
        </Button>
      </div>

      <Sheet open={adding} onClose={() => setAdding(false)} title="افزودن اکانت بازی">
        <GameAccountForm
          allowedCategories={checkoutCtx.recommended}
          defaultCategory={checkoutCtx.defaultCategory}
          credentialType={cart.data?.credentialTypes?.[0]}
          requireBackupCode
          onSaved={(saved, submittedBackup) => {
            setAccount(saved.id);
            if (submittedBackup) {
              setPsnBackupCode(submittedBackup);
              setConfirmSavedPsnBackup(true);
            } else if (saved.hasBackupCode) {
              setConfirmSavedPsnBackup(true);
            }
            setAdding(false);
          }}
        />
      </Sheet>
    </Screen>
  );
}
