"use client";

import Link from "next/link";
import { forwardRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { useTransition } from "@/context/TransitionContext";

interface TransitionLinkProps {
  href: string;
  label?: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  cursorText?: string;
  target?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  "data-showcase-card"?: string;
  "data-flip-id"?: string;
}

export const TransitionLink = forwardRef<HTMLAnchorElement, TransitionLinkProps>(
  function TransitionLink(
    { href, label, children, className, style, ariaLabel, cursorText, target, onClick, onMouseEnter, "data-showcase-card": dataShowcaseCard, "data-flip-id": dataFlipId },
    ref,
  ) {
    const { navigateTo } = useTransition();

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0 ||
        target === "_blank" ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }
      event.preventDefault();
      onClick?.();
      navigateTo(href, label);
    };

    return (
      <Link
        ref={ref}
        href={href}
        target={target}
        onClick={handleClick}
        onMouseEnter={onMouseEnter}
        className={className}
        style={style}
        aria-label={ariaLabel}
        data-cursor-text={cursorText}
        data-showcase-card={dataShowcaseCard}
        data-flip-id={dataFlipId}
      >
        {children}
      </Link>
    );
  },
);
