import React, { useState, useRef, useEffect, memo } from "react";
import Link from "next/link";
import { PersonIcon, ExitIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { useAuth } from "contexts/AuthProviderNew";
import { useLogout } from "hooks/useAuth";
import {
  Container,
  SiteHeader,
  BrandTitle,
  BrandText,
  Toolbar,
  NavLinks,
  NavItem,
  AuthSection,
  AuthButton,
  AuthButtonPrimary,
  AccountMenu,
  AccountTrigger,
  AccountDropdown,
  AccountDropdownItem,
  DropdownDivider,
  Main,
  StyledFooter,
} from "./Layout.styled";

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <StyledFooter>
      © {year}{" "}
      <Link
        href="https://docs.google.com/document/d/1tfDV_R2GXQfTmBAEjzlPUIY__BsU1Yd3eauIfzMVBI4/"
        target="_blank"
        rel="noopener noreferrer"
      >
        ITS Junta
      </Link>
    </StyledFooter>
  );
};

const AccountDropdownMenu = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const logoutMutation = useLogout();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <AccountMenu ref={menuRef}>
      <AccountTrigger onClick={() => setOpen(!open)}>
        My Account <ChevronDownIcon width={14} height={14} />
      </AccountTrigger>
      {open && (
        <AccountDropdown>
          <AccountDropdownItem href="/userprofile">
            <PersonIcon width={16} height={16} />
            My Profile
          </AccountDropdownItem>
          <DropdownDivider />
          <AccountDropdownItem as="button" onClick={handleLogout}>
            <ExitIcon width={16} height={16} />
            Log out
          </AccountDropdownItem>
        </AccountDropdown>
      )}
    </AccountMenu>
  );
};

const SiteNavigation = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Toolbar>
      <NavLinks>
        <NavItem href="/results">Results</NavItem>
        <NavItem href="/standings">Standings</NavItem>
        <NavItem href="/players">Players</NavItem>
        {isAuthenticated && (
          <>
            <NavItem href="/submitform">Submit Form</NavItem>
            <NavItem href="/schedule">My Schedule</NavItem>
          </>
        )}
        <NavItem href="/tournaments">Tournaments</NavItem>
        <NavItem href="/playoffs">Playoffs</NavItem>
        <NavItem href="/hall-of-fame">Hall of Fame</NavItem>
        <NavItem href="/about">About Us</NavItem>
      </NavLinks>
      <AuthSection>
        {isAuthenticated ? (
          <AccountDropdownMenu />
        ) : (
          <>
            <AuthButton href="/login">Log in</AuthButton>
            <AuthButtonPrimary href="/register">Sign Up</AuthButtonPrimary>
          </>
        )}
      </AuthSection>
    </Toolbar>
  );
};

interface LayoutProps {
  children: React.ReactNode;
}

const BrandLogo = memo(() => (
  <BrandTitle href="/">
    <img src="/ts-icon.webp" alt="TS logo" />
    <BrandText>
      <h1>
        <span>TWILIGHT</span>
        <span>STRUGGLE</span>
      </h1>
      <p>International Community</p>
    </BrandText>
  </BrandTitle>
));

BrandLogo.displayName = "BrandLogo";

const Layout = ({ children }: LayoutProps) => {
  return (
    <Container>
      <SiteHeader>
        <BrandLogo />
        <SiteNavigation />
      </SiteHeader>
      <Main>{children}</Main>
      <Footer />
    </Container>
  );
};

export default Layout;
