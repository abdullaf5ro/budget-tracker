import type { AuthError } from "@supabase/supabase-js";

export const PASSWORD_MIN_LENGTH = 6; // Supabase's default minimum

// Turns a Supabase Auth error into a message a person can act on.
export function friendlyAuthError(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Wrong email or password. Please try again.";
    case "user_already_exists":
    case "email_exists":
      return "This email already has an account. Please log in instead.";
    case "weak_password":
      return `That password is too short or too easy to guess. Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    case "email_address_invalid":
    case "validation_failed":
      return "Please enter a valid email address.";
    case "email_not_confirmed":
      return "Please confirm your email first. Check your inbox for the link.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many tries. Please wait a few minutes and try again.";
    case "signup_disabled":
    case "email_provider_disabled":
      return "Sign up is turned off right now.";
  }
  if (error.name === "AuthRetryableFetchError")
    return "Could not connect. Check your internet and try again.";
  return "Something went wrong. Please try again.";
}
