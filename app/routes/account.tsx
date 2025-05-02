import {data as remixData, type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Form, NavLink, Outlet, useLoaderData} from '@remix-run/react';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';

export function shouldRevalidate() {
  return true;
}

export async function loader({context}: LoaderFunctionArgs) {
  const {data, errors} = await context.customerAccount.query(
    CUSTOMER_DETAILS_QUERY,
  );

  if (errors?.length || !data?.customer) {
    throw new Error('Customer not found');
  }

  return remixData(
    {customer: data.customer},
    {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    },
  );
}

export default function AccountLayout() {
  const {customer} = useLoaderData<typeof loader>();

  const heading = customer
    ? customer.firstName
      ? `Welcome, ${customer.firstName}`
      : `Welcome to your account.`
    : 'Account Details';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-gradient-to-b from-white to-gray-50 rounded-xl shadow-md border border-gray-100 overflow-hidden">
        {/* Header with greeting */}
        <div className="relative bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white p-8">
          {/* Subtle texture overlay for depth */}
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjZmZmIj48L3JlY3Q+CjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjY2MiPjwvcmVjdD4KPC9zdmc+')]"></div>
          
          <h1 className="text-2xl sm:text-3xl font-bold drop-shadow-sm">{heading}</h1>
          <p className="mt-1 text-white/80">Manage your orders, addresses and account details</p>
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
        Orders
      </NavLink>
      
      <NavLink 
        to="/account/profile" 
        className={({isActive}) => `
          flex items-center px-4 py-4 border-b-2 text-sm font-medium transition-colors duration-200
          ${isActive 
            ? "border-[var(--color-golden)] text-[var(--color-navy)]" 
            : "border-transparent text-gray-500 hover:text-[var(--color-navy)] hover:border-gray-300"}
        `}
      >
        Profile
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
        Addresses
      </NavLink>
      
      <div className="ml-auto">
        <Logout />
      </div>
    </nav>
  );
}

function Logout() {
  return (
    <Form className="account-logout" method="POST" action="/account/logout">
      <button 
        type="submit" 
        className="flex items-center px-4 py-4 text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
      >
        Sign out
      </button>
    </Form>
  );
}
