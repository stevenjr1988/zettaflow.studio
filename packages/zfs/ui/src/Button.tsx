"use client";
import { Button as AriaButton, type ButtonProps } from "react-aria-components";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";

const styles = tv({
  base: "rounded-full bg-[var(--project-primary,#4338ca)] text-white px-5 py-3 text-sm font-medium hover:bg-[var(--project-primary-hover,#3730a3)] pressed:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4",
});
export function Button({
  className,
  ...props
}: Omit<ButtonProps, "className"> & { className?: string }) {
  return <AriaButton {...props} className={twMerge(styles(), className)} />;
}
