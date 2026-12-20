import type { ComponentProps } from "react";

type ButtonVariant = "primary" | "secondary";
type ButtonSize = "default" | "large";

interface ButtonProps extends ComponentProps<"a"> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}

/**
 * The prototype's pill anchor. A server component; extra anchor props
 * (target, rel, onClick, data-*) pass through.
 */
export function Button({
  variant = "primary",
  size = "default",
  className,
  ...rest
}: ButtonProps) {
  return (
    <a
      className={[
        "inline-flex items-center justify-center gap-[0.55rem] rounded-full border text-center text-base leading-[1.2] font-semibold tracking-[0.01em] no-underline transition-[background-color,color,border-color,transform] duration-150",
        "hover:-translate-y-px active:translate-y-px motion-reduce:transform-none",
        size === "large"
          ? "px-[1.8rem] py-[1.05rem] text-[1.05rem]"
          : "px-[1.5rem] py-[0.85rem]",
        variant === "primary"
          ? "border-transparent bg-accent text-navy hover:bg-accent-strong active:bg-accent-deep"
          : "border-[oklch(0.2822_0.1124_-83.57_/_0.35)] bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-canvas",
        (className ?? "").trim(),
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    />
  );
}
