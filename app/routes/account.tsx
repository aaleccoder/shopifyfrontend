import {data as remixData, type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Form, NavLink, Outlet, useLoaderData} from '@remix-run/react';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';
import {useTranslation} from 'react-i18next';

export function shouldRevalidate() {
  return true;
}

export async function loader({context}: LoaderFunctionArgs) {
  const {data, errors} = await context.customerAccount.query(
    CUSTOMER_DETAILS_QUERY,
  );

  if (errors?.length) {
    throw new Error('Failed to load customer details');
  }

  if (!data?.customer) {
    throw new Error('Customer not found');
  }

  return remixData({customer: data.customer});
}

export default function AccountLayout() {
  const {t} = useTranslation();
  const {customer} = useLoaderData<typeof loader>();

  const heading = customer
    ? customer.firstName
      ? t('account.welcome.withName', { name: customer.firstName })
      : t('account.welcome.default')
    : t('account.details');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-gradient-to-b from-white to-gray-50 rounded-xl shadow-md border border-gray-100 overflow-hidden">
        {/* Header with greeting */}
        <div className="relative bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white p-8">
          {/* Subtle texture overlay for depth */}
          <h1 className="text-3xl font-bold">{heading}</h1>
          <p className="mt-1 text-white/80">{t('account.manageAccount')}</p>
        </div>
        
        {/* Account Navigation */}
        <div className="border-b border-gray-200">
          <AccountMenu />
        </div>
        
        {/* Main Content Area */}
        <div className="p-6 sm:p-8">
          <Outlet context={{customer}} />
        </div>
      </div>
    </div>
  );
}

function AccountMenu() {
  const {t} = useTranslation();
  return (
    <nav role="navigation" className="flex flex-wrap sm:flex-nowrap items-center overflow-x-auto">
      <NavLink 
        to="/account/orders" 
        className={({isActive}) => `
          flex items-center px-4 py-4 border-b-2 text-sm font-medium transition-colors duration-200
          ${isActive 
            ? "border-[var(--color-golden)] text-[var(--color-navy)]" 
            : "border-transparent text-gray-500 hover:text-[var(--color-navy)] hover:border-gray-300"}
        `}
      >
        {t('account.menu.orders')}
      </NavLink>
      
      <NavLink 
        to="/account/addresses" 
        className={({isActive}) => `
          flex items-center px-4 py-4 border-b-2 text-sm font-medium transition-colors duration-200
          ${isActive 
            ? "border-[var(--color-golden)] text-[var(--color-navy)]" 
            : "border-transparent text-gray-500 hover:text-[var(--color-navy)] hover:border-gray-300"}
        `}
      >
        {t('account.menu.addresses')}
      </NavLink>
      
      <div className="ml-auto">
        <Logout />
      </div>
    </nav>
  );
}

function Logout() {
  const {t} = useTranslation();
  return (
    <Form action="/account/logout" method="POST">
      <button
        type="submit"
        className="flex items-center px-4 py-2 text-sm font-medium text-gray-500 hover:text-[var(--color-navy)] transition-colors duration-200"
      >
        {t('account.logout')}
      </button>
    </Form>
  );
}
