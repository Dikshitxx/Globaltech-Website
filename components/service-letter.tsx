import styles from "./service-letter.module.css";

export default function ServiceLetter() {
  return (
    <svg
      aria-hidden="true"
      className={styles.mark}
      focusable="false"
      viewBox="0 0 54 64"
    >
      <path
        d="M43 10.5C37.8 6.2 29.5 4.7 21.5 6.3 12.2 8.1 7.5 14.2 8.4 20.7c.8 6 6 8.8 15 11.1l8.4 2.1c8.2 2 12.1 5.5 11.7 11.2-.5 7.4-8 12.2-18.2 12.2-7.5 0-13.8-2.6-18.4-7.1"
        fill="none"
        stroke="var(--color-primary, #1685E8)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="7"
      />
      <g className={styles.gear}>
        <path
          d="M33.2 21.7h3l.6 2.2a8.5 8.5 0 0 1 2 .8l2-1.1 2.1 2.1-1.1 2a8.5 8.5 0 0 1 .8 2l2.2.6v3l-2.2.6a8.5 8.5 0 0 1-.8 2l1.1 2-2.1 2.1-2-1.1a8.5 8.5 0 0 1-2 .8l-.6 2.2h-3l-.6-2.2a8.5 8.5 0 0 1-2-.8l-2 1.1-2.1-2.1 1.1-2a8.5 8.5 0 0 1-.8-2l-2.2-.6v-3l2.2-.6a8.5 8.5 0 0 1 .8-2l-1.1-2 2.1-2.1 2 1.1a8.5 8.5 0 0 1 2-.8l.6-2.2Z"
          fill="var(--color-primary, #1685E8)"
          stroke="var(--color-background, #FBFDFF)"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
        <circle
          cx="34.7"
          cy="31.8"
          r="3.1"
          fill="var(--color-soft-mint, #DDF3F0)"
          stroke="var(--color-cyan, #22B8CF)"
          strokeWidth="1.4"
        />
      </g>
    </svg>
  );
}

export function ServiceNetworkI() {
  return (
    <svg
      aria-hidden="true"
      className={styles.networkMark}
      focusable="false"
      viewBox="0 0 16 28"
    >
      <path
        d="M8 11v13"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        className={styles.networkLinks}
        d="m5.4 5.2-2.2-1.4m7.4 1.4 2.2-1.4"
        fill="none"
        stroke="var(--color-cyan, #22B8CF)"
        strokeLinecap="round"
        strokeWidth="1.2"
      />
      <circle cx="2.5" cy="3.4" r="1" fill="var(--color-cyan, #22B8CF)" />
      <circle cx="13.5" cy="3.4" r="1" fill="var(--color-cyan, #22B8CF)" />
      <circle
        className={styles.networkNode}
        cx="8"
        cy="5.6"
        r="2.8"
        fill="var(--color-primary, #1685E8)"
        stroke="var(--color-background, #FBFDFF)"
        strokeWidth="1"
      />
    </svg>
  );
}

export function ServiceWordmark() {
  return (
    <span aria-hidden="true" className={styles.wordmark}>
      <ServiceLetter />
      <span className={styles.orbitE}>
        e
        <svg aria-hidden="true" className={styles.orbit} viewBox="0 0 28 18">
          <path
            className={styles.orbitPath}
            d="M1 12C8 3 19 17 27 7"
            fill="none"
            stroke="var(--color-cyan, #22B8CF)"
            strokeLinecap="round"
            strokeWidth="1.25"
          />
          <circle cx="23.5" cy="8" r="1.4" fill="var(--color-primary, #1685E8)" />
        </svg>
      </span>
      r
      <ServiceCircuitV />
      <ServiceNetworkI />
      <ServiceCloudC />
      <span className={styles.codeE}>
        e
        <span aria-hidden="true" className={styles.codeMark}>
          &lt;/&gt;
        </span>
      </span>
      <span className={styles.pixelS}>
        s
        <svg aria-hidden="true" className={styles.pixels} viewBox="0 0 16 14">
          <rect x="10" y="0" width="4" height="4" rx=".8" />
          <rect x="5" y="5" width="4" height="4" rx=".8" />
          <rect x="11" y="10" width="3" height="3" rx=".6" />
        </svg>
      </span>
    </span>
  );
}

export function ServiceHeadingVisual() {
  return (
    <span aria-hidden="true" className={styles.headingVisual}>
      <ServiceHeadingFlourish />
      <span className={styles.headingText}>
        Our <ServiceWordmark />
      </span>
      <ServiceHeadingFlourish mirrored />
    </span>
  );
}

function ServiceHeadingFlourish({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`${styles.flourish} ${mirrored ? styles.flourishMirrored : ""}`}
      focusable="false"
      viewBox="0 0 100 32"
    >
      <path
        d="M2 21C12 5 20 4 32 15s18 13 30 3 22-13 36-7"
        fill="none"
        stroke="var(--color-primary, #1685E8)"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <path
        d="M2 18C12 3 20 2 32 12s18 13 30 3 22-13 36-7"
        fill="none"
        stroke="var(--color-background, #FBFDFF)"
        strokeLinecap="round"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function ServiceCircuitV() {
  return (
    <svg
      aria-hidden="true"
      className={styles.circuitV}
      focusable="false"
      viewBox="0 0 26 22"
    >
      <defs>
        <linearGradient id="service-v-gradient" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-primary, #1685E8)" />
          <stop offset="1" stopColor="var(--color-primary-hover, #0875D1)" />
        </linearGradient>
      </defs>
      <path d="M1 2h5l7 14 7-14h5l-9.5 18h-5Z" fill="url(#service-v-gradient)" />
      <path
        d="M13 10v4h3"
        fill="none"
        stroke="var(--color-soft-mint, #DDF3F0)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.2"
      />
      <circle cx="16" cy="14" r="1.15" fill="var(--color-soft-mint, #DDF3F0)" />
    </svg>
  );
}

function ServiceCloudC() {
  return (
    <span className={styles.cloudC}>
      c
      <svg
        aria-hidden="true"
        className={styles.cloud}
        fill="none"
        viewBox="0 0 24 15"
      >
        <path
          d="M4.5 12.5h13a4 4 0 0 0 .2-8 6.1 6.1 0 0 0-11.6.7 3.7 3.7 0 0 0-1.6 7.3Z"
          fill="var(--color-soft-mint, #DDF3F0)"
          stroke="var(--color-primary, #1685E8)"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  );
}
