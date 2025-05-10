import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {CartLayout} from '~/components/Cart/CartMain';
import {CartForm, Money, type OptimisticCart} from '@shopify/hydrogen';
import {useRef} from 'react';
import {FetcherWithComponents} from '@remix-run/react';
import {useTranslation} from 'react-i18next';

type CartSummaryProps = {
  cart: OptimisticCart<CartApiQueryFragment | null>;
  layout: CartLayout;
  meetsMinOrder: boolean;
};

export function CartSummary({cart, layout, meetsMinOrder}: CartSummaryProps) {
  const {t} = useTranslation();
  const className = layout === 'page' ? 'cart-summary-page' : 'cart-summary-aside';

  const subtotalAmount = cart.cost?.subtotalAmount;
  const totalAmount = cart.cost?.totalAmount;
  const taxAmount = cart.cost?.totalTaxAmount;

  return (
    <div aria-labelledby="cart-summary" className={className}>
      <div className="cart-summary-header">
        <h4>{t('cart.summary.title')}</h4>
      </div>

      <dl>
        <div className="cart-subtotal">
          <dt>{t('cart.subtotal')}</dt>
          <dd>
            {subtotalAmount?.amount ? (
              <Money data={subtotalAmount} />
            ) : (
              '-'
            )}
          </dd>
        </div>

        {taxAmount && (
          <div className="cart-subtotal">
            <dt>{t('cart.taxes')}</dt>
            <dd>
              <Money data={taxAmount} />
            </dd>
          </div>
        )}

        <CartDiscounts 
          discountCodes={cart.discountCodes} 
          totalAmount={Number(totalAmount?.amount ?? 0)}
        />
        
        <div className="cart-subtotal">
          <dt>
            <strong>{t('cart.total')}</strong>
          </dt>
          <dd>
            <strong>
              {totalAmount?.amount ? (
                <Money data={totalAmount} />
              ) : (
                '-'
              )}
            </strong>
          </dd>
        </div>
      </dl>

      <div className="cart-actions">
        <CartCheckoutActions 
          checkoutUrl={cart.checkoutUrl} 
          meetsMinOrder={meetsMinOrder} 
        />
        
        <div className="cart-wholesale-info">
          <small>
            {t('cart.shippingNotes.shippingNotIncluded')}
            <br />
            {t('cart.shippingNotes.deliveryTime')}
            <br />
            {t('cart.shippingNotes.freeShipping')}
          </small>
        </div>
      </div>
    </div>
  );
}

function CartCheckoutActions({
  checkoutUrl,
  meetsMinOrder
}: {
  checkoutUrl?: string;
  meetsMinOrder: boolean;
}) {
  const {t} = useTranslation();
  if (!checkoutUrl) return null;

  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.Create}
      inputs={{
        input: {
          // buyerIdentity can be added here if needed, e.g., for country code
          // buyerIdentity: {
          // countryCode: "ES",
          // },
        },
      }}
    >
      <button 
        type="submit" 
        className="cart-checkout"
        disabled={!meetsMinOrder}
      >
        {t('cart.checkout')}
      </button>
    </CartForm>
  );
}

function CartDiscounts({
  discountCodes,
  totalAmount
}: {
  discountCodes?: CartApiQueryFragment['discountCodes'];
  totalAmount: number;
}) {
  const {t} = useTranslation();
  const codes: string[] =
    discountCodes
      ?.filter((discount) => discount.applicable)
      ?.map(({code}) => code) || [];

  const isWholesaleOrder = totalAmount >= 1000;

  return (
    <div className="cart-discounts">
      {/* Descuentos aplicados */}
      <dl hidden={!codes.length}>
        <div className="cart-discount">
          <dt>{t('cart.discounts.appliedDiscounts')}:</dt>
          <UpdateDiscountForm>
            <div className="cart-discount">
              <code>{codes?.join(', ')}</code>
              <button>{t('cart.discounts.remove')}</button>
            </div>
          </UpdateDiscountForm>
        </div>
      </dl>

      {/* Descuento por volumen */}
      {isWholesaleOrder && !codes.length && (
        <div className="cart-discount">
          <dt>{t('cart.discounts.wholesaleDiscount')}:</dt>
          <dd>
            <UpdateDiscountForm discountCodes={['WHOLESALE10']}>
              <button type="submit">
                {t('cart.discounts.applyWholesale')}
              </button>
            </UpdateDiscountForm>
          </dd>
        </div>
      )}

      {/* Campo para código de descuento */}
      <UpdateDiscountForm discountCodes={codes}>
        <div className="cart-discount-input">
          <input 
            type="text" 
            name="discountCode" 
            placeholder={t('cart.discounts.codePlaceholder')}
          />
          <button type="submit">{t('cart.discounts.apply')}</button>
        </div>
      </UpdateDiscountForm>
    </div>
  );
}

function UpdateDiscountForm({
  discountCodes,
  children,
}: {
  discountCodes?: string[];
  children: React.ReactNode;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.DiscountCodesUpdate}
      inputs={{
        discountCodes: discountCodes || [],
      }}
    >
      {children}
    </CartForm>
  );
}

function CartGiftCard({
  giftCardCodes,
}: {
  giftCardCodes: CartApiQueryFragment['appliedGiftCards'] | undefined;
}) {
  const {t} = useTranslation();
  const appliedGiftCardCodes = useRef<string[]>([]);
  const giftCardCodeInput = useRef<HTMLInputElement>(null);
  const codes: string[] = giftCardCodes?.map(({lastCharacters}) => `***${lastCharacters}`) || [];

  function saveAppliedCode(code: string) {
    const formattedCode = code.replace(/\s/g, ''); // Remove spaces
    if (!appliedGiftCardCodes.current.includes(formattedCode)) {
      appliedGiftCardCodes.current.push(formattedCode);
    }
    giftCardCodeInput.current!.value = '';
  }

  function removeAppliedCode() {
    appliedGiftCardCodes.current = [];
  }

  return (
    <div>
      {/* Have existing gift card applied, display it with a remove option */}
      <dl hidden={!codes.length}>
        <div>
          <dt>{t('cart.giftCard.appliedCards')}</dt>
          <UpdateGiftCardForm>
            <div className="cart-discount">
              <code>{codes?.join(', ')}</code>
              &nbsp;
              <button onSubmit={() => removeAppliedCode}>{t('cart.discounts.remove')}</button>
            </div>
          </UpdateGiftCardForm>
        </div>
      </dl>

      {/* Show an input to apply a discount */}
      <UpdateGiftCardForm
        giftCardCodes={appliedGiftCardCodes.current}
        saveAppliedCode={saveAppliedCode}
      >
        <div>
          <input
            type="text"
            name="giftCardCode"
            placeholder={t('cart.giftCard.codePlaceholder')}
            ref={giftCardCodeInput}
          />
          &nbsp;
          <button type="submit">{t('cart.discounts.apply')}</button>
        </div>
      </UpdateGiftCardForm>
    </div>
  );
}

function UpdateGiftCardForm({
  giftCardCodes,
  saveAppliedCode,
  children,
}: {
  giftCardCodes?: string[];
  saveAppliedCode?: (code: string) => void;
  removeAppliedCode?: () => void;
  children: React.ReactNode;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesUpdate}
      inputs={{
        giftCardCodes: giftCardCodes || [],
      }}
    >
      {(fetcher: FetcherWithComponents<any>) => {
        const code = fetcher.formData?.get('giftCardCode');
        if (code && saveAppliedCode) {
          saveAppliedCode(code as string);
        }
        return children;
      }}
    </CartForm>
  );
}
