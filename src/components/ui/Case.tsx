import type { InputHTMLAttributes, ReactNode } from "react";

/** Case à cocher stylée, avec son libellé cliquable. `className` s'applique au libellé. */
export function Case({
  children,
  className = "",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> & { children?: ReactNode }) {
  return (
    <label className={`flex items-center gap-2 ${className}`}>
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-terracotta focus-visible:outline-3 focus-visible:outline-terracotta"
        {...props}
      />
      {children}
    </label>
  );
}
