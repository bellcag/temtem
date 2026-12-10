import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { ActionButton } from "@/components/dls/ActionButton";
import { TextField } from "@/components/dls/TextField";
import logo from "@/assets/figma-setup/logo.svg";
import {
  confirmMfa,
  confirmPasswordReset,
  requestPasswordReset,
  signIn,
  type SignInResult,
} from "@/lib/tempo-live-agent";

type Step = "sign-in" | "mfa" | "forgot" | "code" | "reset";

export function LiveSignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [step, setStep] = useState<Step>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState<Extract<SignInResult, { status: "software_token_mfa" }> | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitSignIn(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await signIn(email, password);
      if (result.status === "software_token_mfa") {
        setPending(result);
        setCode("");
        setStep("mfa");
        return;
      }
      if (result.status === "unsupported") {
        setError(result.message);
        return;
      }
      onSignedIn();
    } catch (err) {
      const codeName = err instanceof Error && "code" in err ? String((err as { code?: string }).code) : "";
      if (codeName === "PasswordResetRequiredException") {
        setStep("forgot");
        setError("You must reset your password.");
        return;
      }
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setBusy(false);
    }
  }

  async function submitMfa(event: FormEvent) {
    event.preventDefault();
    if (!pending) return;
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const result = await confirmMfa(pending, code);
      if (result.status !== "authenticated") {
        setError(result.status === "unsupported" ? result.message : "Sign-in could not be completed. Try again.");
        if (result.status === "software_token_mfa") setPending(result);
        return;
      }
      onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setBusy(false);
    }
  }

  async function submitForgot(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setCode("");
      setStep("code");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setBusy(false);
    }
  }

  function submitCode(event: FormEvent) {
    event.preventDefault();
    if (!code.trim()) {
      setError("Enter the verification code.");
      return;
    }
    setError("");
    setStep("reset");
  }

  async function submitReset(event: FormEvent) {
    event.preventDefault();
    if (nextPassword !== confirm) {
      setError("Those passwords do not match.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await confirmPasswordReset(email, code, nextPassword);
      setPassword("");
      setNextPassword("");
      setConfirm("");
      setCode("");
      setNotice("Password updated. Sign in with your new password.");
      setStep("sign-in");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-10">
      <div className="w-full max-w-md rounded-[12px] bg-white p-8 shadow-[0_1px_2px_0_#1212120d]">
        <img src={logo} alt="CHANGI airport group" className="mx-auto block h-[35px] w-[130px] object-contain" />
        {step === "sign-in" ? (
          <form onSubmit={submitSignIn} noValidate className="mt-8 flex flex-col gap-8">
            <div className="flex flex-col gap-2 text-center">
              <h1 className="text-[22px] leading-7 font-bold text-black">Welcome back!</h1>
              <p className="text-base text-black">Enter your details to log in to your account.</p>
              {notice ? <p className="text-sm text-purple-700">{notice}</p> : null}
            </div>
            <TextField id="live-email" label="Email" type="email" autoComplete="email" placeholder="name@company.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <TextField
              id="live-password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              error={error}
              onChange={(event) => setPassword(event.target.value)}
              required
              trailing={
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="grid size-8 place-items-center text-grey-500" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />
            <button type="button" onClick={() => { setError(""); setNotice(""); setStep("forgot"); }} className="self-start text-base font-bold text-purple-700">
              Forgot password
            </button>
            <ActionButton type="submit" variant="primary" size="lg" className="h-12 w-full min-w-0" disabled={busy}>
              {busy ? "Signing in…" : "Sign In"}
            </ActionButton>
          </form>
        ) : null}

        {step === "mfa" ? (
          <form onSubmit={submitMfa} noValidate className="mt-8 flex flex-col gap-8">
            <div className="flex flex-col gap-2 text-center">
              <h1 className="text-[22px] leading-7 font-bold text-black">Enter your authenticator code</h1>
              <p className="text-base text-black">Enter the 6-digit code from your authenticator app.</p>
            </div>
            <TextField
              id="live-mfa"
              label="Authenticator code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6-digit code"
              value={code}
              error={error}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              required
            />
            <ActionButton type="submit" variant="primary" size="lg" className="h-12 w-full min-w-0" disabled={busy || code.length !== 6}>
              {busy ? "Checking…" : "Continue"}
            </ActionButton>
          </form>
        ) : null}

        {step === "forgot" ? (
          <form onSubmit={submitForgot} noValidate className="mt-8 flex flex-col gap-8">
            <div className="flex flex-col gap-2 text-center">
              <h1 className="text-[22px] leading-7 font-bold text-black">Forgot password?</h1>
              <p className="text-base text-black">Enter your email to receive a verification code. Sending a new code replaces the previous one.</p>
            </div>
            <TextField id="live-forgot-email" label="Email" type="email" autoComplete="email" placeholder="name@company.com" value={email} error={error} onChange={(event) => setEmail(event.target.value)} required />
            <ActionButton type="submit" variant="primary" size="lg" className="h-12 w-full min-w-0" disabled={busy}>
              {busy ? "Sending…" : "Send"}
            </ActionButton>
            <button type="button" onClick={() => { setError(""); setStep("sign-in"); }} className="text-base font-bold text-purple-700">Back</button>
          </form>
        ) : null}

        {step === "code" ? (
          <form onSubmit={submitCode} noValidate className="mt-8 flex flex-col gap-8">
            <div className="flex flex-col gap-2 text-center">
              <h1 className="text-[22px] leading-7 font-bold text-black">Enter verification code</h1>
              <p className="text-base text-black">If {email} has an active account, we've sent a verification code.</p>
            </div>
            <TextField id="live-code" label="Verification code" autoComplete="one-time-code" value={code} error={error} onChange={(event) => setCode(event.target.value)} required />
            <div className="flex gap-3">
              <ActionButton type="button" variant="secondary" size="lg" className="h-12 min-w-0 flex-1" onClick={() => void requestPasswordReset(email)}>
                Resend code
              </ActionButton>
              <ActionButton type="submit" variant="primary" size="lg" className="h-12 min-w-0 flex-1" disabled={!code.trim()}>
                Proceed
              </ActionButton>
            </div>
            <button type="button" onClick={() => { setError(""); setStep("forgot"); }} className="text-base font-bold text-purple-700">Back</button>
          </form>
        ) : null}

        {step === "reset" ? (
          <form onSubmit={submitReset} noValidate className="mt-8 flex flex-col gap-8">
            <div className="flex flex-col gap-2 text-center">
              <h1 className="text-[22px] leading-7 font-bold text-black">Reset password</h1>
              <p className="text-base text-black">Choose a new password for {email}.</p>
            </div>
            <TextField id="live-new-password" label="New password" type="password" autoComplete="new-password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} required />
            <TextField id="live-confirm-password" label="Confirm new password" type="password" autoComplete="new-password" value={confirm} error={error} onChange={(event) => setConfirm(event.target.value)} required />
            <ActionButton type="submit" variant="primary" size="lg" className="h-12 w-full min-w-0" disabled={busy}>
              {busy ? "Saving…" : "Proceed"}
            </ActionButton>
            <button type="button" onClick={() => { setError(""); setStep("code"); }} className="text-base font-bold text-purple-700">Back</button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
