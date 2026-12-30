import { forwardRef } from "react";
import { Link } from "react-router-dom";
import styles from "./Button.module.css";

function isExternalHref(href) {
  return typeof href === "string" && /^https?:\/\//i.test(href);
}

function ArrowIcon({ kind }) {
  if (kind === "external") {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3.25 10.75L10.75 3.25M10.75 3.25H4.5M10.75 3.25V9.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "down") {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M7 2.25V11.75M7 11.75L2.75 7.5M7 11.75L11.25 7.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="15"
      height="14"
      viewBox="0 0 15 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1.75 7H13.25M13.25 7L8.5 2.25M13.25 7L8.5 11.75"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const Button = forwardRef(function Button(
  {
    to,
    href,
    external,
    variant = "primary",
    compact = false,
    fullWidth = false,
    mobileFull = false,
    arrow = true,
    disabled = false,
    type = "button",
    className = "",
    children,
    onClick,
    ...rest
  },
  ref
) {
  const variantClass = styles[variant] || styles.primary;
  const classes = [
    styles.button,
    variantClass,
    compact ? styles.compact : "",
    fullWidth ? styles.fullWidth : "",
    mobileFull ? styles.mobileFull : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const isExternal = external ?? isExternalHref(href);
  const arrowKind =
    arrow === false
      ? null
      : typeof arrow === "string"
        ? arrow
        : isExternal
          ? "external"
          : "right";

  const content = (
    <>
      <span className={styles.label}>{children}</span>
      {arrowKind && (
        <span
          className={[
            styles.arrow,
            arrowKind === "external" ? styles.arrowExternal : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <ArrowIcon kind={arrowKind} />
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link
        ref={ref}
        to={to}
        className={classes}
        aria-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          if (onClick) {
            onClick(event);
          }
        }}
        {...rest}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        ref={ref}
        href={disabled ? undefined : href}
        className={classes}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        aria-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          if (onClick) {
            onClick(event);
          }
        }}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={classes}
      onClick={onClick}
      {...rest}
    >
      {content}
    </button>
  );
});

export default Button;