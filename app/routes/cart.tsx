import {type MetaFunction, useLoaderData} from '@remix-run/react';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm} from '@shopify/hydrogen';
import {data, type LoaderFunctionArgs, type ActionFunctionArgs, type HeadersFunction} from '@shopify/remix-oxygen';
import {CartMain} from '~/components/Cart/CartMain';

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
        throw new Error('No cart available');
      }

      // Redirect to checkout URL if available
      if (cartResult.checkoutUrl) {
        return new Response(null, {
          status: 303,
          headers: {Location: cartResult.checkoutUrl},
        });
      } else {
        throw new Error('No checkout URL available');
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
  return await cart.get()
}

export default function Cart() {
  const cart = useLoaderData<typeof loader>();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-900">Mi Carrito</h1>
        <p className="text-gray-600 mt-1">
          Revisa los productos en tu carrito y procede al pago cuando estés listo
        </p>
      </div>
      
      <div className="bg-gradient-to-b from-white to-gray-50 rounded-lg shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-gray-200/80 p-6">
        <CartMain layout="page" cart={cart} />
      </div>
    </div>
  );
}
