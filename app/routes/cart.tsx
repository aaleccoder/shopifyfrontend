import {type MetaFunction, useLoaderData} from '@remix-run/react';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm} from '@shopify/hydrogen';
import {data, type LoaderFunctionArgs, type ActionFunctionArgs, type HeadersFunction} from '@shopify/remix-oxygen';
import {CartMain} from '~/components/Cart/CartMain';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

export const meta: MetaFunction = () => {
  return [{title: `Grupo Loureiro | Carrito`}];
};

export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

export async function action({request, context}: ActionFunctionArgs) {
  const {cart} = context;

  const formData = await request.formData();
  const {action, inputs} = CartForm.getFormInput(formData);

  if (!action) {
    throw new Error('No action provided');
  }

  let status = 200;
  let result: CartQueryDataReturn;

  switch (action) {
    case CartForm.ACTIONS.LinesAdd:
      result = await cart.addLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesUpdate:
      result = await cart.updateLines(inputs.lines);
      break;
    case CartForm.ACTIONS.LinesRemove:
      result = await cart.removeLines(inputs.lineIds);
      break;
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;

      // User inputted discount code
      const discountCodes = (
        formDiscountCode ? [formDiscountCode] : []
      ) as string[];

      // Combine discount codes already applied on cart
      discountCodes.push(...inputs.discountCodes);

      result = await cart.updateDiscountCodes(discountCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesUpdate: {
      const formGiftCardCode = inputs.giftCardCode;

      // User inputted gift card code
      const giftCardCodes = (
        formGiftCardCode ? [formGiftCardCode] : []
      ) as string[];

      // Combine gift card codes already applied on cart
      giftCardCodes.push(...inputs.giftCardCodes);

      result = await cart.updateGiftCardCodes(giftCardCodes);
      break;
    }
    case CartForm.ACTIONS.Create: {
      // Handle buyer identity for checkout if provided
      if (inputs.input?.buyerIdentity) {
        await cart.updateBuyerIdentity(inputs.input.buyerIdentity);
      }

      const cartResult = await cart.get();

      if (!cartResult) {
        // Changed from throw to return data for consistency
        return data({ cart: null, errors: [{ message: 'No cart available' }] }, { status: 400 });
      }

      // Validate minimum quantities before proceeding to checkout
      if (cartResult.lines && cartResult.lines.nodes) {
        for (const line of cartResult.lines.nodes) {
          if (!line.merchandise || !line.merchandise.product) {
            // This case should ideally not happen with a valid cart line
            continue;
          }
          const product = line.merchandise.product;
          const minQuantityMetafield = product.metafields?.find(
            (mf) => mf?.namespace === 'custom' && mf?.key === 'cantidad_m_nima_de_compra',
          );

          let minQuantity = 1; // Default minimum quantity
          if (minQuantityMetafield?.value) {
            const parsedMin = parseInt(minQuantityMetafield.value, 10);
            if (!isNaN(parsedMin) && parsedMin > 0) {
              minQuantity = parsedMin;
            }
          }

          if (line.quantity < minQuantity) {
            // Log the failed validation attempt
            console.error(
              `VALIDATION FAILED: Minimum quantity not met for product "${product.title}" (ID: ${product.id}). \\
              Attempted quantity: ${line.quantity}, Minimum required: ${minQuantity}. \\
              Cart ID: ${cartResult.id}. User agent: ${request.headers.get('user-agent')}`
            );
            return data(
              {
                cart: cartResult,
                errors: [
                  {
                    message: `El producto "${product.title}" requiere una cantidad mínima de compra de ${minQuantity} unidades. Actualmente tiene ${line.quantity}.`,
                  },
                ],
              },
              { status: 400 }, // Bad Request
            );
          }
        }
      }
      // End of validation

      // Redirect to checkout URL if available and validation passed
      if (cartResult.checkoutUrl) {
        return new Response(null, {
          status: 303,
          headers: {Location: cartResult.checkoutUrl},
        });
      } else {
        // Changed from throw to return data
        return data({ cart: cartResult, errors: [{ message: 'No checkout URL available' }] }, { status: 500 });
      }
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate: {
      result = await cart.updateBuyerIdentity({
        ...inputs.buyerIdentity,
      });
      break;
    }
    default:
      throw new Error(`${action} cart action is not defined`);
  }

  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  const redirectTo = formData.get('redirectTo') ?? null;
  if (typeof redirectTo === 'string') {
    status = 303;
    headers.set('Location', redirectTo);
  }

  return data(
    {
      cart: result.cart,
      errors: result.errors,
      analytics: {
        cartId,
      },
    },
    {status, headers},
  );
}

export async function loader({context}: LoaderFunctionArgs) {
  const {cart} = context;
  return await cart.get();
}

export default function Cart() {
  const cart = useLoaderData<typeof loader>();
  const totalAmount = Number(cart?.cost?.totalAmount?.amount ?? 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Cart page wrapper with consistent styling */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mi Carrito</h1>
        <p className="text-gray-600 mt-2">
          Revisa los productos en tu carrito y procede al pago cuando estés listo
        </p>
      </div>
      
      {/* Cart content with improved layout */}
      <div className="bg-gradient-to-b from-white to-gray-50 rounded-xl shadow-lg border border-gray-200/80">
        <CartMain layout="page" cart={cart} />
      </div>
    </div>
  );
}
