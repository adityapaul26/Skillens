import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout";
import { EyeIcon, EyeOffIcon } from "../../../components/common/Icons";

const REGISTER_SPECS = [
  {
    title: "Gap Identification",
    detail: "Pinpoint missing competencies prioritized by severity before interviews.",
  },
  {
    title: "Daily Sprint Planning",
    detail: "Break preparation down into concrete, trackable daily milestones.",
  },
  {
    title: "Tailored Resume Export",
    detail: "Generate a clean, role-aligned PDF resume directly from your profile.",
  },
];

const Register = () => {
  const navigate = useNavigate();
  const { loading, handelRegister } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!username.trim() || !email.trim() || !password) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    const result = await handelRegister({ username, email, password });
    if (result?.success) {
      navigate("/");
    } else if (result?.error) {
      setErrorMsg(result.error);
    }
  };

  return (
    <AuthLayout
      headline="Build a targeted interview plan from any job description."
      description="Upload your resume, paste a target role specification, and get a structured preparation workspace in seconds."
      specs={REGISTER_SPECS}
      title="Create account"
      subtitle="Set up your workspace to save and track interview plans."
      errorMsg={errorMsg}
      footer={
        <p>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      }
    >
      <form className="auth-page__form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <div className="input-wrapper">
            <input
              id="username"
              name="username"
              type="text"
              placeholder="johndoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>
        </div>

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
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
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
              <span>Creating account...</span>
            </>
          ) : (
            <span>Create account</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
