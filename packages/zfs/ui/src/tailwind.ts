import { composeRenderProps } from "react-aria-components";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

/**
 * Keyboard focus ring for React Aria components, in USWDS's focus color
 * (`blue-40v`). The offset leaves a gap so the ring stays visible on dark or
 * colored controls. Spread it into a component's `tv()` with `extend`, or call
 * it with render props: `focusRing({ isFocusVisible })`.
 */
export const focusRing = tv({
	base: "outline-uswds-blue-40v outline-offset-2 forced-colors:outline-[Highlight]",
	variants: {
		isFocusVisible: {
			false: "outline-0",
			true: "outline-2",
		},
	},
});

/**
 * Merges a component's own classes with a caller's `className`, which React
 * Aria allows to be a string or a function of the render props. Later classes
 * win, so the caller can override the component's defaults.
 */
export const composeTailwindRenderProps = <T>(
	className: string | ((values: T) => string) | undefined,
	tw: string,
): string | ((values: T) => string) => {
	return composeRenderProps(className, (className) => twMerge(tw, className));
};
