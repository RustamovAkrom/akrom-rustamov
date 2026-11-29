"use client";

import styles from "./PixelField.module.css";

/**
 * Decorative, theme-aware pixel texture for selected homepage sections.
 * CSS-only animation keeps the effect inexpensive and respects reduced motion.
 */
export default function PixelField() {
  return <div className={`${styles.field} section-pixels`} aria-hidden="true" />;
}
