import type {CustomerAddressInput} from '@shopify/hydrogen/customer-account-api-types';
import type {
  AddressFragment,
  CustomerFragment,
} from 'customer-accountapi.generated';
import {
  data,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from '@shopify/remix-oxygen';
import {
  Form,
  useActionData,
  useNavigation,
  useOutletContext,
  type MetaFunction,
  type Fetcher,
} from '@remix-run/react';
import {
  UPDATE_ADDRESS_MUTATION,
  DELETE_ADDRESS_MUTATION,
  CREATE_ADDRESS_MUTATION,
} from '~/graphql/customer-account/CustomerAddressMutations';

export type ActionResponse = {
  addressId?: string | null;
  createdAddress?: AddressFragment;
  defaultAddress?: string | null;
  deletedAddress?: string | null;
  error: Record<AddressFragment['id'], string> | null;
  updatedAddress?: AddressFragment;
};

export const meta: MetaFunction = () => {
  return [{title: 'Addresses'}];
};

export async function loader({context}: LoaderFunctionArgs) {
  await context.customerAccount.handleAuthStatus();

  return {};
}

export async function action({request, context}: ActionFunctionArgs) {
  const {customerAccount} = context;

  try {
    const form = await request.formData();

    const addressId = form.has('addressId')
      ? String(form.get('addressId'))
      : null;
    if (!addressId) {
      throw new Error('You must provide an address id.');
    }

    // this will ensure redirecting to login never happen for mutatation
    const isLoggedIn = await customerAccount.isLoggedIn();
    if (!isLoggedIn) {
      return data(
        {error: {[addressId]: 'Unauthorized'}},
        {
          status: 401,
        },
      );
    }

    const defaultAddress = form.has('defaultAddress')
      ? String(form.get('defaultAddress')) === 'on'
      : false;
    const address: CustomerAddressInput = {};
    const keys: (keyof CustomerAddressInput)[] = [
      'address1',
      'address2',
      'city',
      'company',
      'territoryCode',
      'firstName',
      'lastName',
      'phoneNumber',
      'zoneCode',
      'zip',
    ];

    for (const key of keys) {
      const value = form.get(key);
      if (typeof value === 'string') {
        address[key] = value;
      }
    }

    switch (request.method) {
      case 'POST': {
        // handle new address creation
        try {
          const {data, errors} = await customerAccount.mutate(
            CREATE_ADDRESS_MUTATION,
            {
              variables: {address, defaultAddress},
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressCreate?.userErrors?.length) {
            throw new Error(data?.customerAddressCreate?.userErrors[0].message);
          }

          if (!data?.customerAddressCreate?.customerAddress) {
            throw new Error('Customer address create failed.');
          }

          return {
            error: null,
            createdAddress: data?.customerAddressCreate?.customerAddress,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'PUT': {
        // handle address updates
        try {
          const {data, errors} = await customerAccount.mutate(
            UPDATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                addressId: decodeURIComponent(addressId),
                defaultAddress,
              },
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressUpdate?.userErrors?.length) {
            throw new Error(data?.customerAddressUpdate?.userErrors[0].message);
          }

          if (!data?.customerAddressUpdate?.customerAddress) {
            throw new Error('Customer address update failed.');
          }

          return {
            error: null,
            updatedAddress: address,
            defaultAddress,
          };
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      case 'DELETE': {
        // handles address deletion
        try {
          const {data, errors} = await customerAccount.mutate(
            DELETE_ADDRESS_MUTATION,
            {
              variables: {addressId: decodeURIComponent(addressId)},
            },
          );

          if (errors?.length) {
            throw new Error(errors[0].message);
          }

          if (data?.customerAddressDelete?.userErrors?.length) {
            throw new Error(data?.customerAddressDelete?.userErrors[0].message);
          }

          if (!data?.customerAddressDelete?.deletedAddressId) {
            throw new Error('Customer address delete failed.');
          }

          return {error: null, deletedAddress: addressId};
        } catch (error: unknown) {
          if (error instanceof Error) {
            return data(
              {error: {[addressId]: error.message}},
              {
                status: 400,
              },
            );
          }
          return data(
            {error: {[addressId]: error}},
            {
              status: 400,
            },
          );
        }
      }

      default: {
        return data(
          {error: {[addressId]: 'Method not allowed'}},
          {
            status: 405,
          },
        );
      }
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      return data(
        {error: error.message},
        {
          status: 400,
        },
      );
    }
    return data(
      {error},
      {
        status: 400,
      },
    );
  }
}

export default function Addresses() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  const {defaultAddress, addresses} = customer;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Addresses</h2>
        <p className="text-gray-600 mt-1">Manage your shipping and billing addresses</p>
      </div>
      
      {!addresses.nodes.length ? (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-8 text-center">
          <div className="flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">No Addresses Saved</h3>
            <p className="text-gray-600 max-w-sm mb-6">
              You haven't saved any addresses yet. Add your first address to simplify your checkout experience.
            </p>
            
            <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 w-full max-w-lg">
              <div className="mb-3">
                <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">Add New Address</h3>
              </div>
              <NewAddressForm />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="mb-4 border-b border-gray-200 pb-3">
              <h3 className="text-lg font-semibold text-gray-800">Add New Address</h3>
            </div>
            <NewAddressForm />
          </div>
          
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
            <div className="mb-4 border-b border-gray-200 pb-3">
              <h3 className="text-lg font-semibold text-gray-800">Saved Addresses</h3>
              <p className="text-sm text-gray-500 mt-1">Your existing shipping and billing addresses</p>
            </div>
            <ExistingAddresses
              addresses={addresses}
              defaultAddress={defaultAddress}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function NewAddressForm() {
  const newAddress = {
    address1: '',
    address2: '',
    city: '',
    company: '',
    territoryCode: '',
    firstName: '',
    id: 'new',
    lastName: '',
    phoneNumber: '',
    zoneCode: '',
    zip: '',
  } as CustomerAddressInput;

  return (
    <AddressForm
      addressId={'NEW_ADDRESS_ID'}
      address={newAddress}
      defaultAddress={null}
    >
      {({stateForMethod}) => (
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            disabled={stateForMethod('POST') !== 'idle'}
            formMethod="POST"
            type="submit"
            className={`flex items-center justify-center px-5 py-2.5 rounded-md shadow-md font-medium transition-all duration-200
              ${stateForMethod('POST') !== 'idle' 
                ? "bg-gray-200 text-gray-500 cursor-not-allowed" 
                : "bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"}`
            }
          >
            {stateForMethod('POST') !== 'idle' ? 'Creating...' : 'Create Address'}
          </button>
        </div>
      )}
    </AddressForm>
  );
}

function ExistingAddresses({
  addresses,
  defaultAddress,
}: Pick<CustomerFragment, 'addresses' | 'defaultAddress'>) {
  return (
    <div className="space-y-6">
      {addresses.nodes.map((address) => (
        <div key={address.id} className="border border-gray-200 rounded-lg p-5 bg-gradient-to-b from-white to-gray-50 shadow-sm">
          <AddressForm
            addressId={address.id}
            address={address}
            defaultAddress={defaultAddress}
          >
            {({stateForMethod}) => (
              <div className="flex flex-wrap gap-3 justify-end pt-4 border-t border-gray-200 mt-4">
                <button
                  disabled={stateForMethod('DELETE') !== 'idle'}
                  formMethod="DELETE"
                  type="submit"
                  className={`flex items-center justify-center px-4 py-2 rounded-md font-medium border transition-all duration-200
                    ${stateForMethod('DELETE') !== 'idle' 
                      ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" 
                      : "bg-white text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"}`
                  }
                >
                  {stateForMethod('DELETE') !== 'idle' ? 'Deleting...' : 'Delete'}
                </button>
                <button
                  disabled={stateForMethod('PUT') !== 'idle'}
                  formMethod="PUT"
                  type="submit"
                  className={`flex items-center justify-center px-5 py-2 rounded-md shadow-md font-medium transition-all duration-200
                    ${stateForMethod('PUT') !== 'idle' 
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed" 
                      : "bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"}`
                  }
                >
                  {stateForMethod('PUT') !== 'idle' ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </AddressForm>
        </div>
      ))}
    </div>
  );
}

export function AddressForm({
  addressId,
  address,
  defaultAddress,
  children,
}: {
  addressId: AddressFragment['id'];
  address: CustomerAddressInput;
  defaultAddress: CustomerFragment['defaultAddress'];
  children: (props: {
    stateForMethod: (method: 'PUT' | 'POST' | 'DELETE') => Fetcher['state'];
  }) => React.ReactNode;
}) {
  const {state, formMethod} = useNavigation();
  const action = useActionData<ActionResponse>();
  const error = action?.error?.[addressId];
  const isDefaultAddress = defaultAddress?.id === addressId;
  
  return (
    <Form id={addressId}>
      <fieldset>
        <input type="hidden" name="addressId" defaultValue={addressId} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`firstName-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              First name*
            </label>
            <input
              aria-label="First name"
              autoComplete="given-name"
              defaultValue={address?.firstName ?? ''}
              id={`firstName-${addressId}`}
              name="firstName"
              placeholder="First name"
              required
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div>
            <label htmlFor={`lastName-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              Last name*
            </label>
            <input
              aria-label="Last name"
              autoComplete="family-name"
              defaultValue={address?.lastName ?? ''}
              id={`lastName-${addressId}`}
              name="lastName"
              placeholder="Last name"
              required
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div className="md:col-span-2">
            <label htmlFor={`company-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              Company
            </label>
            <input
              aria-label="Company"
              autoComplete="organization"
              defaultValue={address?.company ?? ''}
              id={`company-${addressId}`}
              name="company"
              placeholder="Company (optional)"
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div className="md:col-span-2">
            <label htmlFor={`address1-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              Address line*
            </label>
            <input
              aria-label="Address line 1"
              autoComplete="address-line1"
              defaultValue={address?.address1 ?? ''}
              id={`address1-${addressId}`}
              name="address1"
              placeholder="Street address, P.O. box, etc."
              required
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div className="md:col-span-2">
            <label htmlFor={`address2-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              Address line 2
            </label>
            <input
              aria-label="Address line 2"
              autoComplete="address-line2"
              defaultValue={address?.address2 ?? ''}
              id={`address2-${addressId}`}
              name="address2"
              placeholder="Apartment, suite, unit, etc. (optional)"
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div>
            <label htmlFor={`city-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              City*
            </label>
            <input
              aria-label="City"
              autoComplete="address-level2"
              defaultValue={address?.city ?? ''}
              id={`city-${addressId}`}
              name="city"
              placeholder="City"
              required
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div>
            <label htmlFor={`zoneCode-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              State / Province*
            </label>
            <input
              aria-label="State/Province"
              autoComplete="address-level1"
              defaultValue={address?.zoneCode ?? ''}
              id={`zoneCode-${addressId}`}
              name="zoneCode"
              placeholder="State / Province"
              required
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div>
            <label htmlFor={`zip-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              Zip / Postal Code*
            </label>
            <input
              aria-label="Zip"
              autoComplete="postal-code"
              defaultValue={address?.zip ?? ''}
              id={`zip-${addressId}`}
              name="zip"
              placeholder="Zip / Postal Code"
              required
              type="text"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div>
            <label htmlFor={`territoryCode-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              Country Code*
            </label>
            <input
              aria-label="Country Code"
              autoComplete="country"
              defaultValue={address?.territoryCode ?? ''}
              id={`territoryCode-${addressId}`}
              name="territoryCode"
              placeholder="e.g. US, CA (2 letters)"
              required
              type="text"
              maxLength={2}
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
          
          <div>
            <label htmlFor={`phoneNumber-${addressId}`} className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              aria-label="Phone Number"
              autoComplete="tel"
              defaultValue={address?.phoneNumber ?? ''}
              id={`phoneNumber-${addressId}`}
              name="phoneNumber"
              placeholder="+16135551111"
              pattern="^\+?[1-9]\d{3,14}$"
              type="tel"
              className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
            />
          </div>
        </div>
        
        <div className="mt-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <div className="relative">
              <input
                defaultChecked={isDefaultAddress}
                id={`defaultAddress-${addressId}`}
                name="defaultAddress"
                type="checkbox"
                className="peer sr-only"
              />
              <div className="w-5 h-5 border border-gray-300 rounded bg-gray-50 shadow-inner peer-checked:bg-[var(--color-navy)] peer-checked:border-[var(--color-navy)] transition-colors peer-focus:ring-2 peer-focus:ring-[var(--color-navy-hover)] peer-focus:ring-opacity-50"></div>
              <svg 
                className="absolute w-3 h-3 text-white top-1 left-1 pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <span className="text-sm font-medium text-gray-700">Set as default address</span>
          </label>
        </div>
        
        {error && (
          <div className="mt-4 rounded-md bg-red-50 border border-red-200 p-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        
        {children({
          stateForMethod: (method) => (formMethod === method ? state : 'idle'),
        })}
      </fieldset>
    </Form>
  );
}
