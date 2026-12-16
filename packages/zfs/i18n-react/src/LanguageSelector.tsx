"use client";

import type { Locale } from "@zfs/i18n";
import type { ReactNode } from "react";
import {
	Button,
	Menu,
	MenuItem,
	MenuTrigger,
	Popover,
} from "react-aria-components";

export type LanguageSelectorProps = {
	locales: readonly Locale[];
	current: Locale;
	languageLabel: string;
	currentLabel: string;
	homeInstead?: { localeIds: readonly string[]; label: string };
	languageIcon: ReactNode;
	selectedIcon: ReactNode;
	onSelect: (id: string) => void;
};
export const LanguageSelector = ({
	locales,
	current,
	languageLabel,
	currentLabel,
	homeInstead,
	languageIcon,
	selectedIcon,
	onSelect,
}: LanguageSelectorProps) => {
	return (
		<MenuTrigger>
			<Button className="data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-uswds-blue-40v outline-offset-2 forced-colors:outline-[Highlight] inline-flex min-h-8 max-w-full cursor-pointer items-center gap-2 rounded-full border border-uswds-gray-40 bg-uswds-gray-90 px-3 py-1 text-sm font-medium text-white data-hovered:bg-uswds-gray-70 data-pressed:border-uswds-mint-cool-20">
				{languageIcon}
				<span className="sr-only">{languageLabel}</span>
				<span className="wrap-anywhere" lang={current.id} dir={current.dir}>
					{current.label}
				</span>
			</Button>
			<Popover
				placement="bottom end"
				offset={8}
				className="w-60 max-w-[calc(100vw-2rem)] overflow-auto rounded-2xl border border-uswds-gray-50 bg-uswds-gray-90 p-1.5 text-white shadow-xl"
			>
				<Menu aria-label={languageLabel} className="outline-none">
					{locales.map(({ id, label, dir }) => {
						const active = id === current.id;
						return (
							<MenuItem
								key={id}
								id={id}
								textValue={label}
								data-active={active || undefined}
								onAction={() => onSelect(id)}
								className="flex min-h-8 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-1 font-medium data-focus-visible:outline-solid data-active:bg-uswds-mint-cool-80 data-active:text-uswds-mint-cool-10 data-hovered:bg-uswds-gray-70 data-focus-visible:outline-2 data-focus-visible:-outline-offset-2 data-focus-visible:outline-uswds-mint-cool-20 forced-colors:data-focus-visible:outline-[Highlight]"
							>
								<span className="wrap-anywhere" lang={id} dir={dir}>
									{label}
								</span>
								{homeInstead?.localeIds.includes(id) && (
									<span className="sr-only">{homeInstead.label}</span>
								)}
								{active && <span className="sr-only">{currentLabel}</span>}
								{active && selectedIcon}
							</MenuItem>
						);
					})}
				</Menu>
			</Popover>
		</MenuTrigger>
	);
};
