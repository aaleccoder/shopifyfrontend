import type {CustomerFragment} from 'customer-accountapi.generated';
import type {CustomerUpdateInput} from '@shopify/hydrogen/customer-account-api-types';
import {CUSTOMER_UPDATE_MUTATION} from '~/graphql/customer-account/CustomerUpdateMutation';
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
} from '@remix-run/react';

export type ActionResponse = {
  error: string | null;
  customer: CustomerFragment | null;
};

export const meta: MetaFunction = () => {
  return [{title: 'Profile'}];
};

export async function loader({context}: LoaderFunctionArgs) {
  await context.customerAccount.handleAuthStatus();

  return {};
}

export async function action({request, context}: ActionFunctionArgs) {
  const {customerAccount} = context;

  if (request.method !== 'PUT') {
    return data({error: 'Method not allowed'}, {status: 405});
  }

  const form = await request.formData();

  try {
    const customer: CustomerUpdateInput = {};
    const validInputKeys = ['firstName', 'lastName'] as const;
    for (const [key, value] of form.entries()) {
      if (!validInputKeys.includes(key as any)) {
        continue;
      }
      if (typeof value === 'string' && value.length) {
        customer[key as (typeof validInputKeys)[number]] = value;
      }
    }

    // update customer and possibly password
    const {data, errors} = await customerAccount.mutate(
      CUSTOMER_UPDATE_MUTATION,
      {
        variables: {
          customer,
        },
      },
    );

    if (errors?.length) {
      throw new Error(errors[0].message);
    }

    if (!data?.customerUpdate?.customer) {
      throw new Error('Customer profile update failed.');
    }

    return {
      error: null,
      customer: data?.customerUpdate?.customer,
    };
  } catch (error: any) {
    return data(
      {error: error.message, customer: null},
      {
        status: 400,
      },
    );
  }
}

export default function AccountProfile() {
  const account = useOutletContext<{customer: CustomerFragment}>();
  const {state} = useNavigation();
  const action = useActionData<ActionResponse>();
  const customer = action?.customer ?? account?.customer;
  const isSubmitting = state !== 'idle';

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
        <p className="text-gray-600 mt-1">Update your personal information</p>
      </div>

      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <Form method="PUT">
          <div className="space-y-6">
            <div>
              <legend className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 mb-4">
                Personal Information
              </legend>
              
              <fieldset className="space-y-4">
                <div>
                  <label 
                    htmlFor="firstName" 
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    First name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="First name"
                    aria-label="First name"
                    defaultValue={customer.firstName ?? ''}
                    minLength={2}
                    className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
                  />
                </div>
                
                <div>
                  <label 
                    htmlFor="lastName" 
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Last name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Last name"
                    aria-label="Last name"
                    defaultValue={customer.lastName ?? ''}
                    minLength={2}
                    className="w-full px-4 py-2 rounded-md border border-gray-300 shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:border-transparent transition-shadow duration-200"
                  />
                </div>
              </fieldset>
            </div>

            {action?.error ? (
              <div className="rounded-md bg-red-50 border border-red-200 p-4">
                <p className="text-sm text-red-700">{action.error}</p>
              </div>
            ) : null}
            
            <div className="flex justify-end pt-4 border-t border-gray-200">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className={`flex items-center justify-center px-5 py-2.5 rounded-md shadow-md font-medium transition-all duration-200
                  ${isSubmitting 
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed" 
                    : "bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"}`
              }
              >
                {isSubmitting ? "Updating..." : "Update Profile"}
              </button>
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
}
