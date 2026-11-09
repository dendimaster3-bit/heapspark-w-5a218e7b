import { Link, useLocation } from "@/lib/router-compat";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type NavLinkCompatProps = Omit<
  React.ComponentPropsWithoutRef<typeof Link>,
  "className"
> & {
  className?: string;
  activeClassName?: string;
  pendingClassName?: string;
};

const NavLink = forwardRef<HTMLAnchorElement, NavLinkCompatProps>(
  (
    {
      className,
      activeClassName,
      pendingClassName: _pendingClassName,
      to,
      ...props
    },
    ref,
  ) => {
    const { pathname } = useLocation();
    const targetPathname = to.split(/[?#]/, 1)[0] || ".";
    const isActive =
      targetPathname === "." ? true : pathname === targetPathname;

    return (
      <Link
        ref={ref}
        to={to}
        className={cn(className, isActive && activeClassName)}
        {...props}
      />
    );
  },
);

NavLink.displayName = "NavLink";

export { NavLink };
