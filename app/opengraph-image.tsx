import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background: "linear-gradient(135deg, #3182F6 0%, #1F56A6 100%)",
          color: "white",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "64px",
          width: "100%",
        }}
      >
        <div
          style={{
            alignItems: "center",
            display: "flex",
            fontSize: 34,
            fontWeight: 700,
            gap: 16,
            opacity: 0.95,
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 9999,
              color: "#1F56A6",
              fontSize: 22,
              fontWeight: 800,
              padding: "8px 16px",
            }}
          >
            전치사주
          </div>
          <span>병원 컨셉 사주 진단</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.08 }}>
            2026년 당신의 운세,
            <br />
            명쾌하게 진단합니다.
          </div>
          <div style={{ fontSize: 34, fontWeight: 500, opacity: 0.95 }}>
            복잡한 한자 없이 1분 만에 결과 확인
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 28,
            fontWeight: 600,
            justifyContent: "space-between",
            opacity: 0.9,
          }}
        >
          <span>saju-doctor-next-build.vercel.app</span>
          <span>무료 사주 요약 리포트</span>
        </div>
      </div>
    ),
    size,
  );
}
