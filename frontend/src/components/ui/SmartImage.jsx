import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./SmartImage.module.css";

function normalizeSrc(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function parseRatio(ratio) {
  if (!ratio) return null;
  if (typeof ratio === "number") return ratio > 0 ? ratio : null;
  const parts = String(ratio)
    .split("/")
    .map((n) => parseFloat(n.trim()));
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
    return parts[0] / parts[1];
  }
  const single = parseFloat(ratio);
  return single > 0 ? single : null;
}

export function SmartImage({
  src,
  fallbackSrc,
  alt = "",
  label,
  tag = "Image Pending",
  hint,
  ratio = "4 / 3",
  portrait = false,
  interactive = true,
  fit = "auto",
  radius = "sm",
  frameless = false,
  priority = false,
  objectPosition,
  className = "",
  imgClassName = "",
  style,
  ...rest
}) {
  const primary = normalizeSrc(src);
  const fallback = normalizeSrc(fallbackSrc);
  const initialSrc = primary || fallback;

  const [activeSrc, setActiveSrc] = useState(initialSrc);
  const [failed, setFailed] = useState(!initialSrc);
  const [useContain, setUseContain] = useState(fit === "contain");
  const imgRef = useRef(null);

  const evaluateFit = useCallback(
    (imgEl) => {
      if (fit === "contain") {
        setUseContain(true);
        return;
      }
      if (fit === "cover-strict") {
        setUseContain(false);
        return;
      }
      if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) {
        return;
      }
      const frameRatio = parseRatio(ratio);
      if (!frameRatio) {
        setUseContain(false);
        return;
      }
      const naturalRatio = imgEl.naturalWidth / imgEl.naturalHeight;
      const mismatch = Math.max(
        naturalRatio / frameRatio,
        frameRatio / naturalRatio
      );
      // Automatically switch to uncropped contain mode if cover would cut off too much of a poster/banner/portrait
      setUseContain(mismatch > 1.35);
    },
    [fit, ratio]
  );

  useEffect(() => {
    const nextSrc = primary || fallback;
    setActiveSrc(nextSrc);
    setFailed(!nextSrc);
    setUseContain(fit === "contain");
  }, [primary, fallback, fit]);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      evaluateFit(el);
    }
  }, [activeSrc, evaluateFit]);

  const handleLoad = (event) => {
    setFailed(false);
    evaluateFit(event.currentTarget);
  };

  const handleError = () => {
    if (fallback && activeSrc !== fallback) {
      setActiveSrc(fallback);
      return;
    }
    setFailed(true);
  };

  const frameClasses = [
    styles.frame,
    frameless ? styles.frameless : "",
    radius === "md" ? styles.radiusMd : "",
    radius === "none" ? styles.radiusNone : "",
    interactive && !failed && activeSrc ? styles.interactive : "",
    portrait ? styles.portrait : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const imageClasses = [
    styles.img,
    useContain ? styles.fitContain : "",
    imgClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const frameStyle = {
    ...(ratio ? { aspectRatio: String(ratio) } : {}),
    ...style,
  };

  const placeholderText = label || alt || "Image placeholder";
  const showImage = Boolean(activeSrc) && !failed;

  return (
    <div className={frameClasses} style={frameStyle} {...rest}>
      {showImage ? (
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          className={imageClasses}
          style={
            !useContain && objectPosition ? { objectPosition } : undefined
          }
        />
      ) : (
        <div
          className={styles.placeholder}
          role="img"
          aria-label={placeholderText}
        >
          {tag && <span className={styles.placeholderTag}>{tag}</span>}
          <span className={styles.placeholderLabel}>{placeholderText}</span>
          {hint && <span className={styles.placeholderHint}>{hint}</span>}
        </div>
      )}
    </div>
  );
}

export default SmartImage;