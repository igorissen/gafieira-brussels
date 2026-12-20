import type { ComponentProps } from "react";

/**
 * The "Gafieira Brussels" wordmark: display face at 600 with an italic 500
 * "Brussels". The caller sets the size (header, footer, small screens).
 */
export function Wordmark({ className, ...rest }: ComponentProps<"span">) {
  return (
    <span
      className={`font-display leading-none font-semibold tracking-[-0.01em] whitespace-nowrap ${className ?? ""}`}
      {...rest}
    >
      Gafieira <em className="font-medium italic">Brussels</em>
    </span>
  );
}
