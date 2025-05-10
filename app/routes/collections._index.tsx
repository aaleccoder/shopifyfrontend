import {type LoaderFunctionArgs, type MetaFunction, redirect} from "@shopify/remix-oxygen";
import { useTranslation } from 'react-i18next';

export const meta: MetaFunction = () => {
  const { t } = useTranslation();
  return [{title: t('collections.meta.title')}];
};

export async function loader(args: LoaderFunctionArgs) {
  const url = new URL(args.request.url);
  if (url.pathname === "/collections" || url.pathname === "/collections/") {
    throw redirect('/collections/all', 301);
  }

  return new Response(null, {
    status: 404,
    statusText: "Not Found",
  });
}
