import { BrandMark } from "../../../components/common/Icons";
import "../auth.form.scss";

const AuthLayout = ({
  headline,
  description,
  specs,
  title,
  subtitle,
  errorMsg,
  children,
  footer,
}) => {
  return (
    <div className="auth-page">
      <div className="auth-page__container">
        {/* Left Editorial Panel */}
        <aside className="auth-page__showcase">
          <div className="auth-page__brand">
            <span className="brand-mark">
              <BrandMark size={30} />
            </span>
            <span className="brand-name">Skillens</span>
          </div>

          <div className="auth-page__pitch">
            <h2>{headline}</h2>
            <p>{description}</p>

            <div className="auth-page__specs">
              {specs.map((spec, idx) => (
                <div key={idx} className="spec-item">
                  <span className="spec-index">0{idx + 1}</span>
                  <div className="spec-copy">
                    <strong>{spec.title}</strong>
                    <span>{spec.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="auth-page__meta">
            <span>Skillens Workspace</span>
            <span>Role Alignment &amp; Prep System</span>
          </div>
        </aside>

        {/* Right Form Panel */}
        <main className="auth-page__form-wrapper">
          <div className="auth-page__form-content">
            <div className="auth-page__mobile-brand">
              <span className="brand-mark">
                <BrandMark size={26} />
              </span>
              <span className="brand-name">Skillens</span>
            </div>

            <div className="auth-page__header">
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>

            {errorMsg && (
              <div className="alert alert--danger" role="alert">
                <span>{errorMsg}</span>
              </div>
            )}

            {children}

            <div className="auth-page__footer">{footer}</div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AuthLayout;
