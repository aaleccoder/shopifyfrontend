import {redirect, type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, Link, type MetaFunction} from '@remix-run/react';
import {Money, Image, flattenConnection} from '@shopify/hydrogen';
import type {OrderLineItemFullFragment, OrderFragment} from 'customer-accountapi.generated';
import {CUSTOMER_ORDER_QUERY} from '~/graphql/customer-account/CustomerOrderQuery';
import {useTranslation} from 'react-i18next';

export const meta: MetaFunction<typeof loader> = ({data}) => {
  const {t} = useTranslation();
  return [{title: t('account.orders.details.meta.title', {orderNumber: data?.order?.name})}];
};

export async function loader({params, context}: LoaderFunctionArgs) {
  if (!params.id) {
    return redirect('/account/orders');
  }

  const orderId = atob(params.id);
  const {data, errors} = await context.customerAccount.query(
    CUSTOMER_ORDER_QUERY,
    {
      variables: {orderId},
    },
  );

  if (errors?.length || !data?.order) {
    throw new Error('account.orders.details.errors.orderNotFound');
  }

  const order = data.order as OrderFragment;

  const lineItems = flattenConnection(order.lineItems) as OrderLineItemFullFragment[];
  const discountApplications = flattenConnection(order.discountApplications);

  const fulfillmentStatus =
    order.fulfillments.nodes[0]?.status ?? 'N/A';

  const firstDiscount = discountApplications[0];

  const discountValue =
    firstDiscount?.value.__typename === 'MoneyV2' && firstDiscount.value;

  const discountPercentage =
    firstDiscount?.value.__typename === 'PricingPercentageValue' &&
    firstDiscount.value.percentage;

  return {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
  };
}

export default function OrderRoute() {
  const {t, i18n} = useTranslation();
  const {
    order,
    lineItems,
    discountValue,
    discountPercentage,
    fulfillmentStatus,
  } = useLoaderData<typeof loader>();
  
  const orderDate = new Date(order.processedAt!);
  
  // Determine status class for badge
  const getStatusClass = () => {
    const status = fulfillmentStatus?.toLowerCase();
    if (status === "fulfilled" || status === "complete") {
      return "bg-green-50 text-green-800 border-green-200";
    } else if (status === "in_progress" || status === "in progress" || status === "processing") {
      return "bg-blue-50 text-blue-800 border-blue-200";
    } else {
      return "bg-amber-50 text-amber-800 border-amber-200";
    }
  };
  
  return (
    <div className="space-y-8">
      {/* Order Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-bold text-gray-800">{t('account.orders.details.orderTitle', {orderNumber: order.name})}</h2>
            <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusClass()}`}>
              {fulfillmentStatus}
            </div>
          </div>
          <p className="text-gray-600">
            {t('account.orders.details.orderDate', {
              date: orderDate.toLocaleDateString(i18n.language, {
                year: "numeric", 
                month: "long", 
                day: "numeric"
              })
            })}
          </p>
        </div>
        
        <Link
          to="/account/orders"
          className="text-[var(--color-navy)] font-medium flex items-center hover:underline"
        >
          <svg className="mr-2 w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          {t('account.orders.details.backToOrders')}
        </Link>
      </div>
      
      {/* Order Items */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('account.orders.details.table.product')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('account.orders.details.table.price')}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('account.orders.details.table.quantity')}
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('account.orders.details.table.total')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lineItems.map((lineItem, lineItemIndex) => (
                <OrderLineRow key={lineItemIndex} lineItem={lineItem} />
              ))}
            </tbody>
            <tfoot>
              {((discountValue && discountValue.amount) || discountPercentage) && (
                <tr>
                  <th scope="row" colSpan={3} className="hidden md:table-cell"></th>
                  <th scope="row" className="px-6 py-3 text-sm font-medium text-gray-900 text-right md:hidden">
                    {t('account.orders.details.table.discounts')}
                  </th>
                  <td className="px-6 py-3 text-right text-sm font-medium text-red-600">
                    {discountPercentage ? (
                      <span>{t('account.orders.details.table.discountPercentage', {percentage: discountPercentage})}</span>
                    ) : (
                      discountValue && <Money data={discountValue!} />
                    )}
                  </td>
                </tr>
              )}
              <tr className="bg-gray-50">
                <th scope="row" colSpan={3} className="hidden md:table-cell"></th>
                <th scope="row" className="px-6 py-3 text-sm font-medium text-gray-900 text-right md:hidden">
                  {t('account.orders.details.table.subtotal')}
                </th>
                <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                  <span className="md:hidden inline-block w-20 text-right">{t('account.orders.details.table.subtotal')}: </span>
                  <Money data={order.subtotal!} />
                </td>
              </tr>
              <tr className="bg-gray-50">
                <th scope="row" colSpan={3} className="hidden md:table-cell"></th>
                <th scope="row" className="px-6 py-3 text-sm font-medium text-gray-900 text-right md:hidden">
                  {t('account.orders.details.table.tax')}
                </th>
                <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                  <span className="md:hidden inline-block w-20 text-right">{t('account.orders.details.table.tax')}: </span>
                  <Money data={order.totalTax!} />
                </td>
              </tr>
              <tr className="bg-gray-50">
                <th scope="row" colSpan={3} className="hidden md:table-cell"></th>
                <th scope="row" className="px-6 py-4 text-base font-medium text-gray-900 text-right md:hidden">
                  {t('account.orders.details.table.total')}
                </th>
                <td className="px-6 py-4 whitespace-nowrap text-base font-semibold text-gray-900 text-right">
                  <span className="md:hidden inline-block w-20 text-right">{t('account.orders.details.table.total')}: </span>
                  <Money data={order.totalPrice!} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      
      {/* Order Info and Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shipping Info */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-3 mb-4">
            {t('account.orders.details.shippingAddress')}
          </h3>
          {order?.shippingAddress ? (
            <address className="not-italic">
              <p className="font-medium text-gray-800">{order.shippingAddress.name}</p>
              {order.shippingAddress.formatted ? (
                <p className="mt-1 text-gray-600 whitespace-pre-line">{order.shippingAddress.formatted}</p>
              ) : null}
              {order.shippingAddress.formattedArea ? (
                <p className="mt-1 text-gray-600">{order.shippingAddress.formattedArea}</p>
              ) : null}
            </address>
          ) : (
            <p className="text-gray-500 italic">{t('account.orders.details.noShippingAddress')}</p>
          )}
        </div>
        
        {/* Status and Actions */}
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-3 mb-4">
            {t('account.orders.details.orderStatus')}
          </h3>
          
          <div className="mb-6">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusClass()}`}>
              {fulfillmentStatus}
            </div>
          </div>
          
          <a 
            target="_blank" 
            href={order.statusPageUrl} 
            rel="noreferrer"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-md shadow-md font-medium transition-all duration-200 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"
          >
            {t('account.orders.details.viewOrderStatus')}
            <svg className="ml-2 w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

function OrderLineRow({lineItem}: {lineItem: OrderLineItemFullFragment}) {
  return (
    <tr key={lineItem.id}>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          {lineItem?.image && (
            <div className="flex-shrink-0 h-16 w-16 mr-4 border border-gray-200 rounded-md overflow-hidden bg-gradient-to-b from-gray-50 to-white shadow-sm">
              <Image 
                data={lineItem.image} 
                width={96} 
                height={96} 
                className="h-full w-full object-contain object-center"
              />
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-gray-900">{lineItem.title}</p>
            {lineItem.variantTitle && lineItem.variantTitle !== "Default Title" && (
              <p className="text-xs text-gray-500 mt-1">{lineItem.variantTitle}</p>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        <Money data={lineItem.price!} />
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {lineItem.quantity}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
        <Money data={lineItem.totalDiscount!} />
      </td>
    </tr>
  );
}
