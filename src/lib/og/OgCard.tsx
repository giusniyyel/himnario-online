import { site } from "@/lib/site-metadata";

export const ogImageSize = { width: 1200, height: 630 };

export function OgCard({
  kicker,
  kickerColor = "#ffc250",
  title,
  subtitle,
  footer,
  titleSize = 64
}: {
  kicker?: string;
  kickerColor?: string;
  title: string;
  subtitle?: string;
  footer?: string;
  titleSize?: number;
}) {
  return (
    <div
      style={{
        alignItems: "center",
        background: site.themeColor,
        color: "#ffffff",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        justifyContent: "center",
        padding: "64px",
        textAlign: "center",
        width: "100%"
      }}
    >
      <div
        style={{
          background: kickerColor,
          borderRadius: 999,
          height: 96,
          marginBottom: 32,
          width: 96
        }}
      />
      {kicker ? (
        <div
          style={{
            color: kickerColor,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "0.12em",
            marginBottom: 16,
            textTransform: "uppercase"
          }}
        >
          {kicker}
        </div>
      ) : null}
      <div
        style={{
          display: "flex",
          fontSize: titleSize,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
          maxWidth: 980
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            color: kickerColor,
            display: "flex",
            fontSize: 32,
            fontWeight: 600,
            marginTop: 24
          }}
        >
          {subtitle}
        </div>
      ) : null}
      {footer ? (
        <div
          style={{
            color: "#d9e3f9",
            display: "flex",
            fontSize: 24,
            lineHeight: 1.4,
            marginTop: 28,
            maxWidth: 820
          }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}
