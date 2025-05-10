import {Link, useLoaderData, type MetaFunction} from '@remix-run/react';
import {
  Money,
  getPaginationVariables,
  flattenConnection,
} from '@shopify/hydrogen';
import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {CUSTOMER_ORDERS_QUERY} from '~/graphql/customer-account/CustomerOrdersQuery';
import type {
  CustomerOrdersFragment,
  OrderItemFragment,
} from 'customer-accountapi.generated';
import {PaginatedResourceSection} from '~/components/Reusables/PaginatedResourceSection';
import type { FunctionComponent } from 'react';
import {useTranslation} from 'react-i18next';
import i18next from 'i18next';

export const meta: MetaFunction = () => {
  const {t} = useTranslation();
  return [{title: t('account.orders.meta.title')}];
};

export async function loader({request, context}: LoaderFunctionArgs) {
  // Ensure user is authenticated
  await context.customerAccount.handleAuthStatus();

  const paginationVariables = getPaginationVariables(request, {
    pageBy: 20,
  });

  const {data, errors} = await context.customerAccount.query(
    CUSTOMER_ORDERS_QUERY,
    {
      variables: {
        ...paginationVariables,
      },
    },
  );

  if (errors?.length) {
    console.error('GraphQL Errors:', errors);
    throw new Error(`Failed to load customer orders: ${errors.map(e => e.message).join(', ')}`);
  }

  if (!data?.customer) {
    console.error('No customer data found:', data);
    throw new Error('Customer not found. Please ensure you are logged in.');
  }

  return {customer: data.customer};
}

export default function Orders() {
  const {t} = useTranslation();
  const {customer} = useLoaderData<{customer: CustomerOrdersFragment}>();
  const {orders} = customer;
  const totalOrders = orders.nodes.length;
  
  return (
    <div className="orders">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{t('account.orders.title')}</h2>
        <p className="text-gray-600 mt-1">{t('account.orders.subtitle')}</p>
      </div>
      
      {orders.nodes.length ? (
        <OrdersTable orders={orders} totalCount={totalOrders} />
      ) : (
        <EmptyOrders />
      )}
    </div>
  );
}

function OrdersTable({
  orders,
  totalCount,
}: Pick<CustomerOrdersFragment, 'orders'> & {totalCount: number}) {
  const OrderItemComponent: FunctionComponent<{
    node: OrderItemFragment;
    index: number;
  }> = ({node}) => <OrderItem order={node} />;

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
      {orders?.nodes.length ? (
        <div className="divide-y divide-gray-200">
          <PaginatedResourceSection<OrderItemFragment> 
            connection={orders} 
            totalCount={totalCount}
          >
            {OrderItemComponent}
          </PaginatedResourceSection>
        </div>  
      ) : (
        <EmptyOrders />
      )}
    </div>
  );
}

function EmptyOrders() {
  const {t} = useTranslation();
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 text-center">
      <div className="flex flex-col items-center justify-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M20.91 8.84 8.56 2.23a1.93 1.93 0 0 0-1.81 0L3.1 4.13a2.12 2.12 0 0 0-.05 3.69l12.22 6.93a2 2 0 0 0 1.94 0L21 12.51a2.12 2.12 0 0 0-.09-3.67Z"></path><path d="m3.09 8.84 12.35-6.61a1.93 1.93 0 0 1 1.81 0l3.65 1.9a2.12 2.12 0 0 1 .1 3.69L8.73 14.75a2 2 0 0 1-1.94 0L3 12.51a2.12 2.12 0 0 1 .09-3.67Z"></path><line x1="12" y1="22" x2="12" y2="13"></line><path d="M20 13.5v3.37a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13.5"></path></svg>
        </div>
        <h3 className="text-xl font-medium text-gray-800 mb-2">{t('account.orders.emptyState.title')}</h3>
        <p className="text-gray-600 max-w-sm mb-6">
          {t('account.orders.emptyState.message')}
        </p>
        <Link
          to="/collections/all"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-md shadow-md font-medium transition-all duration-200 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"
        >
          {t('account.orders.emptyState.cta')}
          <svg className="ml-2 w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </Link>
      </div>
    </div>
  );
}

function OrderItem({order}: {order: OrderItemFragment}) {
  const {t} = useTranslation();
  const fulfillmentStatus = flattenConnection(order.fulfillments)[0]?.status;
  const financialStatus = order.financialStatus || "PENDING";
  const orderDate = new Date(order.processedAt);
  
  // Determine status styles based on fulfillment status
  const getStatusClass = () => {
    if (fulfillmentStatus?.toLowerCase() === "fulfilled") {
      return "bg-green-50 text-green-800 border-green-200";
    } else if (fulfillmentStatus?.toLowerCase() === "in_progress" || fulfillmentStatus?.toLowerCase() === "in progress") {
      return "bg-blue-50 text-blue-800 border-blue-200";
    } else {
      return "bg-amber-50 text-amber-800 border-amber-200";
    }
  };
  
  return (
    <div className="p-5 hover:bg-gray-50 transition-colors duration-150 relative">
      <Link 
        to={`/account/orders/${btoa(order.id)}`}
        className="absolute inset-0 z-10"
        aria-label={t('account.orders.item.viewDetails', { orderNumber: order.number })}
      >
        <span className="sr-only">{t('account.orders.item.viewDetails', { orderNumber: order.number })}</span>
      </Link>
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-0">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {t('account.orders.item.orderNumber', { number: order.number })}
            </h3>
            
            {/* Status Badge */}
            <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClass()} border`}>
              {fulfillmentStatus || financialStatus}
            </div>
          </div>
          
          <p className="text-sm text-gray-500">
            {orderDate.toLocaleDateString(i18next.language, {
              year: "numeric", 
              month: "long", 
              day: "numeric"
            })}
          </p>
        </div>
        
        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6">
          <div className="text-lg font-medium text-gray-900">
            <Money data={order.totalPrice} />
          </div>
          
          <div className="text-[var(--color-navy)]">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </div>
        </div>
      </div>
    </div>
  );
}
