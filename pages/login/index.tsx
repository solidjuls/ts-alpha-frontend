import React, { useState, useEffect, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import styled from "styled-components";
import { Spinner } from "@radix-ui/themes";
import ReCAPTCHA from "react-google-recaptcha";
import { useLoginWithRedirect, useLogout, useIsAuthenticated } from "../../hooks/useAuth";
import { Label } from "components/Label";
import { Checkbox } from "components/Checkbox";
import {
  Page,
  Card,
  Title,
  Form,
  Field,
  StyledInput,
  StyledPasswordInput,
  CheckboxRow,
  PrimaryButton,
  Links,
  Message,
  RouterError,
  RecaptchaWrapper
 } from "styles/login.styled";

const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";


/* =========================
   localStorage helpers (email only — never store passwords)
   ========================= */

const EMAIL_KEY = "mail";

const saveEmail = (mail: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(EMAIL_KEY, mail);
  }
};

const getSavedEmail = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem(EMAIL_KEY);
  }
  return null;
};

const clearSavedEmail = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(EMAIL_KEY);
  }
};

/* =========================
   Login form
   ========================= */

const LoginFormComponent: React.FC = () => {
  const router = useRouter();
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [mail, setMail] = useState<string>("");
  const [pwd, setPwd] = useState<string>("");
  const [saveCred, setSaveCred] = useState<boolean>(true);
  const [validationError, setValidationError] = useState<string>("");
  const [recaptchaCompleted, setRecaptchaCompleted] = useState(false);

  // Get redirect URL from query parameter
  const redirectUrl = router.query.redirect as string | undefined;
  const loginMutation = useLoginWithRedirect(redirectUrl);
  const showRegistrationSuccess = router.query.registered === "1";

  useEffect(() => {
    const savedEmail = getSavedEmail();
    if (savedEmail) {
      setMail(savedEmail);
    }
  }, []);

  const validate = (): boolean => {
    if (!mail.trim()) {
      setValidationError("Email is required");
      return false;
    }
    if (!pwd.trim()) {
      setValidationError("Password is required");
      return false;
    }
    if (recaptchaSiteKey && !recaptchaRef.current?.getValue()) {
      setValidationError("Please complete the reCAPTCHA");
      return false;
    }
    setValidationError("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const recaptchaToken = recaptchaRef.current?.getValue() || undefined;
      await loginMutation.mutateAsync({ mail: mail.trim(), pwd, rememberMe: saveCred, recaptchaToken });

      if (saveCred) saveEmail(mail.trim());
      else clearSavedEmail();
    } catch (error) {
      recaptchaRef.current?.reset();
      setRecaptchaCompleted(false);
      console.error("Login error:", error);
    }
  };

  const handleRememberMeChange = (checked: boolean) => {
    setSaveCred(checked);
    if (!checked) clearSavedEmail();
  };

  const errorMessage =
    validationError ||
    loginMutation.error?.response?.data?.message ||
    loginMutation.error?.message;

  return (
    <Card>
      <Title>Login</Title>

      <Form onSubmit={handleSubmit}>
        <Field>
          <Label htmlFor="mail">
            Email
          </Label>
          <StyledInput
            type="email"
            id="mail"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
            disabled={loginMutation.isPending}
            required
          />
        </Field>

        <Field>
          <Label htmlFor="pwd">
            Password
          </Label>
          <StyledPasswordInput
            id="pwd"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            disabled={loginMutation.isPending}
            required
          />
        </Field>

        <CheckboxRow>
          <Checkbox
            text="Remember Me"
            onCheckedChange={handleRememberMeChange}
            checked={saveCred}
          />
        </CheckboxRow>

        {showRegistrationSuccess && (
          <Message $variant="success">Account created successfully</Message>
        )}

        {errorMessage && (
          <Message $variant="error">
            {errorMessage}
          </Message>
        )}

        {recaptchaSiteKey && (
          <RecaptchaWrapper>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={recaptchaSiteKey}
              onChange={() => setRecaptchaCompleted(true)}
              onExpired={() => {
                setRecaptchaCompleted(false);
                setValidationError("");
              }}
            />
          </RecaptchaWrapper>
        )}

        <PrimaryButton type="submit" disabled={loginMutation.isPending || (recaptchaSiteKey !== "" && !recaptchaCompleted)}>
          {loginMutation.isPending ? <Spinner size="3" /> : "Login"}
        </PrimaryButton>

        <Links>
          <Link href="/forgot-password" passHref>
            <PrimaryButton>
              Forgot your password?
            </PrimaryButton>
          </Link>
          <Link href="/register" passHref>
            <PrimaryButton>
              Create Account
            </PrimaryButton>
          </Link>
        </Links>
      </Form>
    </Card>
  );
};

/* =========================
   Logout card
   ========================= */

const WelcomeText = styled.h2`
  margin: 0 0 16px;
  text-align: center;

  font-size: 18px;
  font-weight: 700;
  color: var(--primary-text);
`;

const LogoutComponent: React.FC<{ userName: string }> = ({ userName }) => {
  const logoutMutation = useLogout();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <Card>
      <WelcomeText>Hi {userName}!</WelcomeText>

      <PrimaryButton onClick={handleLogout} disabled={logoutMutation.isPending}>
        {logoutMutation.isPending ? <Spinner size="3" /> : "Sign out"}
      </PrimaryButton>

      {logoutMutation.error && (
        <Message $variant="error">
          {logoutMutation.error?.response?.data?.message || "Logout failed"}
        </Message>
      )}
    </Card>
  );
};

/* =========================
   Page
   ========================= */

const LoginPage: React.FC = () => {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useIsAuthenticated();

  return (
    <>
      <Head>
        <title>{isAuthenticated ? "Sign Out" : "Login"} - Twilight Struggle</title>
      </Head>

      <Page>
        {isLoading ? (
          <Spinner size="3" />
        ) : isAuthenticated && user ? (
          <LogoutComponent userName={user.name} />
        ) : (
          <LoginFormComponent />
        )}

        {router?.query?.error && (
          <RouterError>
            <Message $variant="error">Could not sign in</Message>
          </RouterError>
        )}
      </Page>
    </>
  );
};

export default LoginPage;
