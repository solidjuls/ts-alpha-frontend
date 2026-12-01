import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { PersonIcon, ExitIcon, ChevronDownIcon } from "@radix-ui/react-icons";
import { useAuth } from "contexts/AuthProviderNew";
import { useLogout } from "hooks/useAuth";
import {
  Container,
  SiteHeader,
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
  AccountDropdownButton,
  DropdownDivider,
  Banner,
  BannerTitle,
  BannerContent,
  BannerSubtitle,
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

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Logout clicked');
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
          <AccountDropdownButton onClick={handleLogout}>
            <ExitIcon width={16} height={16} />
            Log out
          </AccountDropdownButton>
        </AccountDropdown>
      )}
    </AccountMenu>
  );
};

const SiteNavigation = () => {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Toolbar>
      <NavLinks>
        <NavItem href="/results" prefetch={false}>Results</NavItem>
        <NavItem href="/standings" prefetch={false}>Standings</NavItem>
        <NavItem href="/players" prefetch={false}>Players</NavItem>
        {isAuthenticated && (
          <>
            <NavItem href="/submit-game" prefetch={false}>Submit Form</NavItem>
            <NavItem href="/schedule" prefetch={false}>My Schedule</NavItem>
          </>
        )}
        <NavItem href="/tournaments" prefetch={false}>Tournaments</NavItem>
        <NavItem href="/playoffs" prefetch={false}>Playoffs</NavItem>
        <NavItem href="/hall-of-fame" prefetch={false}>Hall of Fame</NavItem>
        <NavItem href="/about" prefetch={false}>About Us</NavItem>
      </NavLinks>
      {!isLoading && (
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
      )}
    </Toolbar>
  );
};

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const router = useRouter();

  const handleBannerClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on the inner link
    if ((e.target as HTMLElement).closest('a[href="/about"]')) {
      return;
    }
    router.push("/");
  };

  return (
    <Container>
      <Banner onClick={handleBannerClick}>
        <Image
          src="/menu-image.jpeg"
          alt="Twilight Struggle Banner"
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
        <BannerContent>
          <BannerTitle>
            International Twilight Struggle Community
          </BannerTitle>
          <BannerSubtitle>
            Powered by <Link href="/about" prefetch={false}>ITS Junta</Link>
          </BannerSubtitle>
        </BannerContent>
      </Banner>

      <SiteHeader>
        <SiteNavigation />
      </SiteHeader>

      <Main>{children}</Main>
      <Footer />
    </Container>
  );
};

export default Layout;
