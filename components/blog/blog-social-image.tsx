export function BlogSocialImage({
  title,
  label,
}: {
  title: string;
  label: string;
}) {
  return (
    <div
      style={{
        alignItems: "stretch",
        backgroundColor: "#F2F8FE",
        color: "#111827",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        height: "100%",
        justifyContent: "space-between",
        overflow: "hidden",
        padding: "66px 76px",
        position: "relative",
        width: "100%",
      }}
    >
      <div
        style={{
          border: "1px solid rgba(22,133,232,0.13)",
          borderRadius: 999,
          height: 500,
          position: "absolute",
          right: -100,
          top: -180,
          width: 500,
        }}
      />
      <div
        style={{
          border: "1px solid rgba(22,133,232,0.13)",
          borderRadius: 999,
          height: 340,
          position: "absolute",
          right: -18,
          top: -98,
          width: 340,
        }}
      />
      <div style={{ alignItems: "center", display: "flex", gap: 14, position: "relative" }}>
        <div
          style={{
            backgroundColor: "#087BEE",
            borderRadius: 6,
            height: 34,
            width: 7,
          }}
        />
        <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>
          GlobalTech
        </span>
        <span style={{ color: "#64748B", fontSize: 18 }}> / {label}</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          maxWidth: 1000,
          position: "relative",
        }}
      >
        <p
          style={{
            color: "#087BEE",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 3,
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          Ideas for what&apos;s next
        </p>
        <h1
          style={{
            fontSize: 54,
            fontWeight: 700,
            letterSpacing: -2.5,
            lineHeight: 1.08,
            margin: "20px 0 0",
            maxHeight: 245,
            overflow: "hidden",
          }}
        >
          {title}
        </h1>
      </div>
      <div
        style={{
          borderTop: "1px solid #DCE7F3",
          color: "#64748B",
          fontSize: 16,
          paddingTop: 18,
          position: "relative",
        }}
      >
        Technology · Innovation · Digital transformation
      </div>
    </div>
  );
}
