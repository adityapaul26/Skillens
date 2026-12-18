import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout";
import { EyeIcon, EyeOffIcon } from "../../../components/common/Icons";

const LOGIN_SPECS = [
  {
    title: "Role Compatibility Analysis",
    detail: "Structured comparison of your resume against target job specifications.",
  },
  {
    title: "Technical & Behavioral Banks",
    detail: "Tailored interview questions paired with evaluation criteria and model answers.",
  },
  {
    title: "Day-by-Day Execution Plan",
    detail: "Focused preparation roadmap and role-aligned PDF resume export.",
  },
];

const Login = () => {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    const result = await handleLogin({ email, password });
    if (result?.success) {
      navigate("/");
    } else if (result?.error) {
      setErrorMsg(result.error);
    }
  };

  return (
    <AuthLayout
      headline="Structured preparation for high-stakes technical interviews."
      description="Analyze your resume against real job descriptions, surface skill gaps early, and work from a focused preparation plan."
      specs={LOGIN_SPECS}
      title="Sign in"
      subtitle="Enter your credentials to access your workspace."
      errorMsg={errorMsg}
      footer={
        <p>
          Don&apos;t have an account? <Link to="/register">Create one</Link>
        </p>
      }
    >
      <form className="auth-page__form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <div className="input-wrapper">
            <input
              id="email"
              name="email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <div className="input-wrapper">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              className="has-action"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="input-action-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--lg"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="ui-spinner" aria-hidden="true" />
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign in</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
