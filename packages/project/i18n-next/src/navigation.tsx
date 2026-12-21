"use client";

import { routing } from "@project/i18n";
import { type LinkProps, LocalizedLink } from "@zfs/i18n-next/navigation";
import { BrowserLanguageSelector } from "@zfs/i18n-react/browser";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

export const Link = (props: LinkProps) => (
	<LocalizedLink {...props} routing={routing} />
);

type Props = Omit<ComponentProps<typeof BrowserLanguageSelector>, "navigate">;
export const LanguageSelector = (props: Props) => {
	const router = useRouter();
	return (
		<BrowserLanguageSelector
			{...props}
			navigate={(href) => router.replace(href, { scroll: false })}
		/>
	);
};
