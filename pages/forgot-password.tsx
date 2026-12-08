import React, { useState, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import { Spinner } from "@radix-ui/themes";
import ReCAPTCHA from "react-google-recaptcha";
import { Label } from "components/Label";
import { useResetPasswordRequest } from "../hooks/useAuth";
import {
  ResetContainer,
  ResetCard,
  FormTitle,
  FormField,
  InfoText,
  Form,
  StyledInput,
  PrimaryButton,
  BackLink,
  Message,
  RecaptchaWrapper
} from "styles/resetPassword.styled";

const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";

/* =========================
   Reset Password Form
   ========================= */

const ResetPasswordFormComponent: React.FC = () => {
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [recaptchaCompleted, setRecaptchaCompleted] = useState(false);

  const resetPasswordMutation = useResetPasswordRequest();

  const validate = (): boolean => {
    if (!email.trim()) {
      setMessage("Email is required");
      setIsSuccess(false);
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setMessage("Please enter a valid email address");
      setIsSuccess(false);
      return false;
    }

    setMessage("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setMessage("");

    try {
      const recaptchaToken = recaptchaRef.current?.getValue() || undefined;
      const result = await resetPasswordMutation.mutateAsync({ mail: email.trim(), recaptchaToken });

      if (result.success) {
        setMessage(result.message);
        setIsSuccess(true);
        setEmail("");
      } else {
        setMessage(result.message);
        setIsSuccess(false);
      }
    } catch (error: any) {
      recaptchaRef.current?.reset();
      setRecaptchaCompleted(false);
      console.error("Password reset request error:", error);

      if (error.response?.data?.message) setMessage(error.response.data.message);
      else if (error.message) setMessage(error.message);
      else setMessage("An error occurred. Please try again later.");

      setIsSuccess(false);
    }
  };

  return (
    <ResetCard>
      <FormTitle>Reset Password</FormTitle>

      <InfoText>Enter your email address to receive a password reset link.</InfoText>

      <Form onSubmit={handleSubmit}>
        <FormField>
          <Label htmlFor="email">Email Address</Label>
          <StyledInput
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={resetPasswordMutation.isPending}
            placeholder="Enter your email address"
            required
          />
        </FormField>

        {message && <Message $variant={isSuccess ? "success" : "error"}>{message}</Message>}

        {recaptchaSiteKey && (
          <RecaptchaWrapper>
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={recaptchaSiteKey}
              onChange={() => setRecaptchaCompleted(true)}
              onExpired={() => setRecaptchaCompleted(false)}
            />
          </RecaptchaWrapper>
        )}

        <PrimaryButton type="submit" disabled={resetPasswordMutation.isPending || (recaptchaSiteKey !== "" && !recaptchaCompleted)}>
          {resetPasswordMutation.isPending ? <Spinner size="3" /> : <b>Send Reset Link</b>}
        </PrimaryButton>
      </Form>

      <BackLink>
        <Link href="/login">Back to Login</Link>
      </BackLink>
    </ResetCard>
  );
};

/* =========================
   Page
   ========================= */

const ResetPasswordPage: React.FC = () => {
  return (
    <>
      <Head>
        <title>Reset Password - Twilight Struggle</title>
        <meta name="description" content="Reset your password" />
      </Head>

      <ResetContainer>
        <ResetPasswordFormComponent />
      </ResetContainer>
    </>
  );
};

export default ResetPasswordPage;
