import { useState } from "react";
import api from "../../Axios";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout, { inputClass, labelClass, buttonClass, errorInputClass, Spinner, FieldError } from "../components/AuthLayout";
import AuthSuccess from "../components/AuthSuccess";
import { validateEmail } from "./validation";
import catPeek from "../assets/pet-cat-peek.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const navigate = useNavigate();

  // loading states
  const [loading, setLoading] = useState(false);

  function clearError(field) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function submit(e) {
    e.preventDefault();

    const nextErrors = {};
    const emailError = validateEmail(email);
    if(emailError) nextErrors.email = emailError;
    if(!password) nextErrors.password = "Password is required";

    setErrors(nextErrors);
    if(Object.keys(nextErrors).length > 0) return;

    setLoading(true);

    try {
      const res = await api.post("/pet/login", { email: email.trim(), password });

      localStorage.setItem("token", res.data.token);
      setStatus("success");

      setTimeout(() => {
        if (res.data.isNewUser) {
          navigate("/test"); // Take the quiz
        } else {
          navigate("/swipe"); // Go to main app
        }
      }, 1800);

    } catch (error) {
      console.log(error);
      setLoading(false);
      const code = error.response?.status;
      setErrors({
        password: (code === 401 || code === 404)
          ? "That email or password doesn't match. Try again."
          : "Something went wrong. Please try again.",
      });
    }
  }

  if(status === "success") {
    return (
      <AuthLayout pet={catPeek}>
        <AuthSuccess title="You're in!" subtitle="Taking you to the pets..." />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout pet={catPeek}>
      <div className="text-center">
        <h1 className="text-[30px] font-extrabold tracking-tight text-[#0B0B0B]">Log in</h1>
        <p className="mt-2 text-[15px] text-[#6B7280]">Continue your search for a companion.</p>
      </div>

      <form className="mt-6 flex flex-col gap-4" onSubmit={submit} noValidate>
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
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-semibold text-[#1F2937]">Password</label>
            <Link to="/forgot-password" className="text-[13px] font-semibold text-[#0B7A58] hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            className={`${inputClass} ${errors.password ? errorInputClass : ""}`}
            value={password}
            onChange={(e) => { setPassword(e.target.value); clearError("password"); }}
          />
          <FieldError>{errors.password}</FieldError>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          disabled={loading}
          className={buttonClass}
        >
          {loading && <Spinner />}
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      {/* Sign Up Link */}
      <p className="mt-5 text-center text-sm text-[#6B7280]">
        New here?{" "}
        <Link to="/signup" className="font-semibold text-[#0B7A58] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Login
