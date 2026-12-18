import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { BrandMark } from "./Icons";
import "../../styles/navbar.scss";

const Navbar = () => {
  const { user, handelLogout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const onLogout = async () => {
    await handelLogout();
    navigate("/login");
  };

  const displayName = user?.username || user?.email?.split("@")[0] || "Account";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="skillens-navbar">
      <div className="skillens-navbar__inner">
        <div className="skillens-navbar__left">
          <Link to="/" className="skillens-navbar__brand">
            <span className="brand-mark">
              <BrandMark size={26} />
            </span>
            <span className="brand-wordmark">Skillens</span>
          </Link>

          <span className="skillens-navbar__divider" aria-hidden="true" />

          <Link
            to="/"
            className={`skillens-navbar__link ${pathname === "/" ? "skillens-navbar__link--active" : ""}`}
          >
            Workspace
          </Link>
        </div>

        <div className="skillens-navbar__user-menu">
          {user && (
            <div className="skillens-navbar__profile" title={user.email || displayName}>
              <div className="profile-avatar">{initial}</div>
              <span className="profile-name">{displayName}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="skillens-navbar__logout-btn"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
