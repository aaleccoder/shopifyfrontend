import {type LoaderFunctionArgs, type MetaFunction, redirect} from "@shopify/remix-oxygen";

export const meta: MetaFunction = () => {
  return [{title: "Grupo Loureiro | Colecciones"}];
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
