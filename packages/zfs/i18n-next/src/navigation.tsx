"use client";

import type { Locales } from "@zfs/i18n";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import {
	type LinkProps as AriaLinkProps,
	Link as ReactAriaLink,
} from "react-aria-components";

export type LinkProps = Omit<AriaLinkProps, "href" | "render"> & {
	href: string;
	locale?: string;
	prefetch?: boolean;
	replace?: boolean;
	scroll?: boolean;
};

export const LocalizedLink = ({
	routing,
	href,
	locale,
	prefetch = false,
	replace,
	scroll,
	...props
}: LinkProps & { routing: Locales }) => {
	const { locale: segment } = useParams<{ locale: string }>();
	if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href) || props.download) {
		return <ReactAriaLink {...props} href={href} />;
	}
	const target = href.startsWith("/")
		? routing.localizeHref(href, segment, locale)
		: href;
	return (
		<ReactAriaLink
			{...props}
			href={target}
			render={(anchor) =>
				"href" in anchor ? (
					<NextLink
						{...anchor}
						href={target}
						prefetch={prefetch}
						replace={replace}
						scroll={scroll}
					/>
				) : (
					<span {...anchor} />
				)
			}
		/>
	);
};
