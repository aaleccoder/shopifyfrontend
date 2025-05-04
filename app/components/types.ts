import type { HeaderQuery, HeaderCollectionsQuery, CartApiQueryFragment } from 'storefrontapi.generated';

export type Viewport = 'desktop' | 'mobile';

export interface HeaderProps {
  header: HeaderQuery;
  collections?: HeaderCollectionsQuery | null;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  onClickSearch?: any;
}

export interface HeaderMenuProps {
  menu: HeaderProps['header']['menu'];
  collections?: HeaderProps['collections'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}

export interface HeaderCtasProps extends Pick<HeaderProps, 'isLoggedIn' | 'cart' | 'onClickSearch'> {}