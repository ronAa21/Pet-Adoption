import api from "../../Axios";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from 'sonner';
import AuthLayout, { inputClass, labelClass, buttonClass, errorInputClass, Spinner, FieldError } from "../components/AuthLayout";
import AuthSuccess from "../components/AuthSuccess";
import { validateUsername, validateEmail, validatePassword, getPasswordStrength } from "./validation";
import dogPeek from "../assets/pet-dog-peek.png";

function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const [confPass, setConfPass] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const navigate = useNavigate();

  const strength = getPasswordStrength(password);

  // loading states
  const [loading, setLoading] = useState(false);

  function clearError(field) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function submit(e) {
    e.preventDefault();

    const nextErrors = {};
    const usernameError = validateUsername(username);
    if(usernameError) nextErrors.username = usernameError;

    const emailError = validateEmail(email);
    if(emailError) nextErrors.email = emailError;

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
      await api.post("/pet/signup", { username: username.trim(), email: email.trim(), password });

      setLoading(false);
      setStatus("success");
    } catch (error) {
      setLoading(false);

      if(error.response?.status === 409) {
        const field = error.response.data.field === "username" ? "username" : "email";
        setErrors({ [field]: error.response.data.message });
      } else {
        toast.error('Signup failed', {
          description: error.response?.data?.message || error.message,
        });
      }
    }
  }

  if(status === "success") {
    return (
      <AuthLayout pet={dogPeek}>
        <AuthSuccess title="Welcome to the pack!" subtitle="Your account is ready.">
          <button
            type="button"
            className={buttonClass}
            onClick={() => navigate("/login")}
          >
            Start browsing
          </button>
        </AuthSuccess>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout pet={dogPeek}>
      <div className="text-center">
        <h1 className="text-[30px] font-extrabold tracking-tight text-[#0B0B0B]">Create account</h1>
        <p className="mt-2 text-[15px] text-[#6B7280]">Start your adoption journey today.</p>
      </div>

      <form className="mt-6 flex flex-col gap-4" onSubmit={submit} noValidate>
        {/* Username Input */}
        <div>
          <label htmlFor="username" className={labelClass}>Username</label>
          <input
            id="username"
            type="text"
            placeholder="e.g. pawsandclaws"
            autoComplete="username"
            className={`${inputClass} ${errors.username ? errorInputClass : ""}`}
            value={username}
            onChange={(e) => { setUsername(e.target.value); clearError("username"); }}
          />
          <FieldError>{errors.username}</FieldError>
        </div>

        {/* Email Input */}
        <div>
          <label htmlFor="email" className={labelClass}>Email address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className={`${inputClass} ${errors.email ? errorInputClass : ""}`}
            value={email}
            onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
          />
          <FieldError>{errors.email}</FieldError>
        </div>

        {/* Password Input */}
        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <input
            id="password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            className={`${inputClass} ${errors.password ? errorInputClass : ""}`}
            value={password}
            onChange={(e) => { setPass(e.target.value); clearError("password"); }}
          />
          <FieldError>{errors.password}</FieldError>

          {strength && (
            <div className="mt-2 flex items-center gap-2.5 px-1">
              <div className="flex flex-1 gap-1.5">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                      n <= strength.level ? strength.barClass : "bg-[#E2E8ED]"
                    }`}
                  />
                ))}
              </div>
              <span className={`text-[12px] font-semibold ${strength.textClass}`} aria-live="polite">
                {strength.label}
              </span>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirm-password" className={labelClass}>Confirm password</label>
          <input
            id="confirm-password"
            type="password"
            placeholder="Type it again"
            autoComplete="new-password"
            className={`${inputClass} ${errors.confPass ? errorInputClass : ""}`}
            value={confPass}
            onChange={(e) => { setConfPass(e.target.value); clearError("confPass"); }}
          />
          <FieldError>{errors.confPass}</FieldError>
        </div>

        {/* Sign Up Button */}
        <button
          type="submit"
          disabled={loading}
          className={buttonClass}
        >
          {loading && <Spinner />}
          {loading ? "Creating account..." : "Join the pack"}
        </button>
      </form>

      {/* Login Link */}
      <p className="mt-5 text-center text-sm text-[#6B7280]">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-[#0B7A58] hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Signup
