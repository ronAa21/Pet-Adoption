import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../../Axios";
import AuthLayout, { inputClass, labelClass, buttonClass, errorInputClass, Spinner, FieldError } from "../components/AuthLayout";
import AuthSuccess from "../components/AuthSuccess";
import { validatePassword } from "./validation";
import catPeek from "../assets/pet-cat-peek.png";

function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [password, setPass] = useState("");
  const [confPass, setConfPass] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();

    const nextErrors = {};
    const passwordError = validatePassword(password);
    if(passwordError) nextErrors.password = passwordError;

    if(!confPass) {
      nextErrors.confPass = "Please confirm your password";
    } else if(password && password !== confPass) {
      nextErrors.confPass = "Passwords don't match.";
    }

    setErrors(nextErrors);
    if(Object.keys(nextErrors).length > 0) return;

    setLoading(true);

    try {
      await api.post("/pet/reset-password", { token, password });

      setLoading(false);
      setStatus("success");
    } catch (error) {
      setLoading(false);
      setErrors({
        password: error.response?.data?.message || "Something went wrong. Please try again.",
      });
    }
  }

  if(!token) {
    return (
      <AuthLayout pet={catPeek}>
        <div className="text-center">
          <h1 className="text-[30px] font-extrabold tracking-tight text-[#0B0B0B]">Invalid reset link</h1>
          <p className="mt-2 text-[15px] text-[#6B7280]">This link is missing a reset token. Request a new link to continue.</p>
        </div>

        <Link to="/forgot-password" className={`${buttonClass} mt-6`}>
          Request a new link
        </Link>

        <p className="mt-5 text-center text-sm text-[#6B7280]">
          Remembered it?{" "}
          <Link to="/login" className="font-semibold text-[#0B7A58] hover:underline">
            Back to log in
          </Link>
        </p>
      </AuthLayout>
    );
  }

  if(status === "success") {
    return (
      <AuthLayout pet={catPeek}>
        <AuthSuccess title="Password reset!" subtitle="You can log in with your new password now.">
          <button
            type="button"
            className={buttonClass}
            onClick={() => navigate("/login")}
          >
            Back to log in
          </button>
        </AuthSuccess>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout pet={catPeek}>
      <div className="text-center">
        <h1 className="text-[30px] font-extrabold tracking-tight text-[#0B0B0B]">Reset password</h1>
        <p className="mt-2 text-[15px] text-[#6B7280]">Choose a new password for your account.</p>
      </div>

      <form className="mt-6 flex flex-col gap-4" onSubmit={submit} noValidate>
        <div>
          <label htmlFor="password" className={labelClass}>New password</label>
          <input
            id="password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            className={`${inputClass} ${errors.password ? errorInputClass : ""}`}
            value={password}
            onChange={(e) => { setPass(e.target.value); setErrors((prev) => ({ ...prev, password: undefined })); }}
          />
          <FieldError>{errors.password}</FieldError>
        </div>

        <div>
          <label htmlFor="confirm-password" className={labelClass}>Confirm password</label>
          <input
            id="confirm-password"
            type="password"
            placeholder="Type it again"
            autoComplete="new-password"
            className={`${inputClass} ${errors.confPass ? errorInputClass : ""}`}
            value={confPass}
            onChange={(e) => { setConfPass(e.target.value); setErrors((prev) => ({ ...prev, confPass: undefined })); }}
          />
          <FieldError>{errors.confPass}</FieldError>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={buttonClass}
        >
          {loading && <Spinner />}
          {loading ? "Resetting..." : "Reset password"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-[#6B7280]">
        Remembered it?{" "}
        <Link to="/login" className="font-semibold text-[#0B7A58] hover:underline">
          Back to log in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default ResetPassword
