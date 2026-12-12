import styled from "styled-components";
import Link, { LinkProps } from "next/link";
import React, { forwardRef } from "react";
import { media } from "theme";

const NoPrefetchLink = forwardRef<HTMLAnchorElement, LinkProps>(
  (props, ref) => React.createElement(Link, { ...props, prefetch: false, ref })
);
NoPrefetchLink.displayName = "NoPrefetchLink";

export const Container = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-main);
`;

export const SiteHeader = styled.header`
  max-width: 1180px;
  width: 100%;
  margin: 0 auto;
  padding: 16px;
  border-bottom: 3px double var(--border);
`;

export const BrandTitle = styled(Link)`
  display: flex;
  align-items: center;
  gap: clamp(12px, 2.5vw, 22px);
  max-height: 220px;
  text-decoration: none !important;
  color: inherit;
  cursor: pointer;

  img {
    height: clamp(80px, 14vw, 140px);
    width: clamp(80px, 14vw, 140px);
    flex: none;
    object-fit: contain;
  }

  ${media.md} {
    display: none;
  }
`;

export const BrandText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;

  h1 {
    font-family: var(--font-display);
    font-size: clamp(32px, 5vw, 56px);
    font-weight: 900;
    line-height: 1;
    text-transform: uppercase;
    margin: 0;
    letter-spacing: 0.06em;
    width: 320px;
    display: flex;
    flex-direction: column;

    span {
      display: flex;
      justify-content: space-between;
      white-space: nowrap;
    }
  }

  p {
    font-family: var(--font-display);
    font-size: clamp(14px, 2.5vw, 24px);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted-text);
    margin: 8px 0 0;
  }
`;

export const Toolbar = styled.nav`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  justify-content: space-between;

  ${media.md} {
    padding: 12px 0;
    border-bottom: 1px solid var(--border);
  }
`;

export const NavLinks = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
`;

export const AuthSection = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
`;

export const AuthButton = styled(NoPrefetchLink)`
  font: 600 13px var(--font-body);
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--primary-text);
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  text-decoration: none !important;
  white-space: nowrap;

  &:hover {
    background: var(--primary-text);
    color: var(--bg-card);
    text-decoration: none !important;
  }
`;

export const AuthButtonPrimary = styled(AuthButton)`
  background: var(--primary-text);
  color: var(--bg-card);

  &:hover {
    background: var(--bg-card);
    color: var(--primary-text);
  }
`;

export const AccountMenu = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

export const AccountTrigger = styled.button`
  font: 600 13px var(--font-body);
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--primary-text);
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;

  &:hover {
    background: var(--primary-text);
    color: var(--bg-card);
  }
`;

export const AccountDropdown = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 4px;
  min-width: 160px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  overflow: hidden;
`;

export const AccountDropdownItem = styled.a`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  font: 500 13px var(--font-body);
  color: var(--primary-text);
  cursor: pointer;
  text-decoration: none !important;
  border: none;
  background: none;
  width: 100%;
  text-align: left;

  &:hover {
    background: var(--bg-main);
    text-decoration: none !important;
  }

  svg {
    flex: none;
  }
`;

export const AccountDropdownButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  font: 500 13px var(--font-body);
  color: var(--primary-text);
  cursor: pointer;
  border: none;
  background: none;
  width: 100%;
  text-align: left;

  &:hover {
    background: var(--bg-main);
  }

  svg {
    flex: none;
  }
`;

export const DropdownDivider = styled.div`
  height: 1px;
  background: var(--border);
`;

export const NavItem = styled(NoPrefetchLink)`
  font: 600 13px var(--font-body);
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--primary-text);
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  text-decoration: none !important;

  &:hover {
    background: var(--primary-text);
    color: var(--bg-card);
    text-decoration: none !important;
  }
`;

export const Banner = styled.div`
  position: relative;
  width: 100%;
  height: 220px;
  overflow: hidden;
  cursor: pointer;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0.45),
      rgba(0, 0, 0, 0.55)
    );
    z-index: 1;
  }
`;

export const BannerContent = styled.div`
  position: absolute;
  z-index: 2;
  inset: 0;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 0 1rem;
  text-align: center;
`;

export const BannerTitle = styled.h1`
  margin: 0;
  color: #ffffff;

  font-size: clamp(1.5rem, 4vw, 2.5rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
`;

export const BannerSubtitle = styled.h2`
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.9);

  font-size: clamp(0.95rem, 2vw, 1.1rem);
  font-weight: 600;
  letter-spacing: 0.02em;

  a {
    color: #ffffff;
    text-decoration: underline;
    text-underline-offset: 3px;

    &:hover {
      opacity: 0.9;
    }
  }
`;

export const Main = styled.main`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  max-width: 1180px;
  width: 100%;
  margin: 0 auto;
  padding: 1rem;
`;

export const StyledFooter = styled.footer`
  text-align: center;
  padding: 1rem;
  font-size: 0.85rem;
  color: var(--muted-text);

  a {
    text-decoration: none !important;

    &:hover {
      text-decoration: none !important;
    }
  }
`;

export const LogoSpan = styled.span`
  margin-left: 0.5rem;
  display: inline-flex;
  vertical-align: middle;
`;
