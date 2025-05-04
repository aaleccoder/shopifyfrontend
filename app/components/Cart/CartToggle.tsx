import { Suspense } from 'react';
import { Await, useAsyncValue } from '@remix-run/react';
import { useOptimisticCart } from '@shopify/hydrogen';
import type { CartApiQueryFragment } from 'storefrontapi.generated';
import { CartToggleButton } from './CartModal';
import type { HeaderProps } from '../../types/types';

export function CartToggle({ cart }: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartToggleButton count={null} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const cart = useAsyncValue() as CartApiQueryFragment | null;
  const optimisticCart = useOptimisticCart(cart);

  return (
    <CartToggleButton
      count={optimisticCart?.totalQuantity ?? 0}
      total={optimisticCart?.cost?.totalAmount ? {
        amount: optimisticCart.cost.totalAmount.amount ?? "0",
        currencyCode: optimisticCart.cost.totalAmount.currencyCode!
      } : undefined}
    />
  );
}
