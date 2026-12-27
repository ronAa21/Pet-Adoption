import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../Axios";
import AuthLayout, { inputClass, labelClass, buttonClass, errorInputClass, Spinner, FieldError } from "../components/AuthLayout";
import { validateEmail } from "./validation";
import catPeek from "../assets/pet-cat-peek.png";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();

    const emailError = validateEmail(email);
    if(emailError) {
      setError(emailError);
      return;
    }

    setSent(false);
    setError(null);
    setLoading(true);

    try {
      await api.post("/pet/forgot-password", { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout pet={catPeek}>
      <div className="text-center">
        <h1 className="text-[30px] font-extrabold tracking-tight text-[#0B0B0B]">Forgot password?</h1>
        <p className="mt-2 text-[15px] text-[#6B7280]">Enter your email and we'll send you a reset link.</p>
      </div>

      <form className="mt-6 flex flex-col gap-4" onSubmit={submit} noValidate>
        <div>
          <label htmlFor="email" className={labelClass}>Email address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className={`${inputClass} ${error ? errorInputClass : ""}`}
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(null); }}
          />
          <FieldError>{error}</FieldError>
        </div>

        {sent && (
          <p className="success-rise rounded-2xl bg-[#E8F5EF] px-4 py-3 text-sm text-[#0B7A58]" role="status">
            If an account exists for <span className="font-semibold">{email.trim()}</span>, a reset link is on its way.
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={buttonClass}
        >
          {loading && <Spinner />}
          {loading ? "Sending..." : "Send reset link"}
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

export default ForgotPassword
