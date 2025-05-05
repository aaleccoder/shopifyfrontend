import {Money} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';

export function ProductPrice({
  price,
  compareAtPrice,
  className = '', // Add className prop
}: {
  price?: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
  className?: string; // Define type for className
}) {
  const hasDiscount =
    compareAtPrice &&
    parseFloat(compareAtPrice.amount) > parseFloat(price?.amount ?? '0');

  let discountPercentage: number | null = null;
  if (hasDiscount && price && compareAtPrice) {
    const priceAmount = parseFloat(price.amount);
    const compareAtAmount = parseFloat(compareAtPrice.amount);
    if (compareAtAmount > 0) {
      discountPercentage = Math.round(
        ((compareAtAmount - priceAmount) / compareAtAmount) * 100,
      );
    }
  }

  return (
    <div className={`product-price flex items-baseline gap-2 ${className}`}>
      {price ? (
        <Money
          data={price}
          className={`font-semibold ${hasDiscount ? 'text-red-600' : 'text-[var(--color-text-dark)]'}`}
        />
      ) : (
        <span>&nbsp;</span> // Keep placeholder if no price
      )}
      {hasDiscount && compareAtPrice && (
        <s className="text-xs text-[var(--color-text-medium)]">
          <Money data={compareAtPrice} />
        </s>
      )}
      {discountPercentage !== null && (
        <span className="ml-1 inline-block rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700 border border-red-200 shadow-inner">
          -{discountPercentage}%
        </span>
      )}
    </div>
  );
}
