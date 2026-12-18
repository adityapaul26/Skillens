import "../../styles/loader.scss";

const Loader = ({
  title = "Loading",
  subtitle,
  fullScreen = false,
  showBar = false,
}) => {
  return (
    <div
      className={`minimal-loader ${fullScreen ? "minimal-loader--fullscreen" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="minimal-loader__inner">
        <div className="minimal-loader__ring" aria-hidden="true" />
        <div className="minimal-loader__text">
          {title && <h2>{title}</h2>}
          {subtitle && <p>{subtitle}</p>}
        </div>
        {showBar && (
          <div className="minimal-loader__bar" aria-hidden="true">
            <div className="minimal-loader__bar-fill" />
          </div>
        )}
      </div>
    </div>
  );
};

export default Loader;
