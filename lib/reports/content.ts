export type ReportFirstInfo = {
  name?: string;
  relation?: string;
  gender?: "M" | "F" | string;
  calendarType?: "solar" | "lunar" | string;
  birthDate?: string;
  birthTime?: string | null;
};

export type ReportSection = {
  id: string;
  icon: string;
  title: string;
  body: string;
};

export type GeneratedReportContent = {
  headline: string;
  summary: string;
  sections: ReportSection[];
};

function formatBirthDateLabel(raw: string | undefined): string {
  if (!raw) return "출생일 미상";
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return raw;
  return `${m[1]}년 ${m[2]}월 ${m[3]}일`;
}

function genderLabel(gender: string | undefined): string {
  if (gender === "M") return "남성";
  if (gender === "F") return "여성";
  return "성별 미상";
}

function calendarLabel(calendarType: string | undefined): string {
  if (calendarType === "lunar") return "음력";
  if (calendarType === "solar") return "양력";
  return "달력 정보 없음";
}

function timeLabel(birthTime: string | null | undefined): string {
  return birthTime || "시간 모름";
}

export function buildReportContent(firstInfo?: ReportFirstInfo): GeneratedReportContent {
  const name = firstInfo?.name || "고객";
  const relation = firstInfo?.relation || "본인";
  const gender = genderLabel(firstInfo?.gender);
  const calendar = calendarLabel(firstInfo?.calendarType);
  const birthDate = formatBirthDateLabel(firstInfo?.birthDate);
  const birthTime = timeLabel(firstInfo?.birthTime);

  const headline = `${name}님의 사주 해설`;
  const summary =
    "기질의 강점과 경계 포인트를 함께 봐야 운의 흐름을 안정적으로 끌어갈 수 있습니다. 핵심은 속도 조절과 관계의 온도 관리입니다.";

  const sections: ReportSection[] = [
    {
      id: "core",
      icon: "✦",
      title: "기질 요약: 차분함 속 추진력",
      body: `${name}님(${gender}, ${relation})은 기본적으로 판단이 빠르고 실행력이 좋은 편입니다. 다만 초반 속도가 빨라질수록 디테일이 누락되기 쉬우니, 결정 전 체크리스트를 두는 것이 성과를 안정시킵니다.`,
    },
    {
      id: "timing",
      icon: "◔",
      title: "운의 리듬: 초반 신중, 후반 가속",
      body: `출생 정보(${birthDate}, ${calendar}, ${birthTime}) 기준으로 보면 올해 운세는 초반보다 중후반에 탄력이 붙는 흐름입니다. 상반기에는 기반 정비와 관계 정돈, 하반기에는 실행과 확장이 유리합니다.`,
    },
    {
      id: "money",
      icon: "¤",
      title: "재물: 공격보다 방어가 먼저",
      body: "돈의 흐름은 한 번에 크게 벌기보다 새는 지출을 줄일 때 체감이 큽니다. 자동결제, 고정비, 충동구매 패턴을 먼저 정리하면 수입 증가 효과가 더 오래 유지됩니다.",
    },
    {
      id: "work",
      icon: "⌁",
      title: "일/학업: 완성도 승부",
      body: "이번 흐름은 '양보다 질'이 중요합니다. 여러 일을 동시에 벌이기보다 핵심 1~2개 과제를 끝까지 밀어붙일 때 평판과 결과가 같이 올라갑니다.",
    },
    {
      id: "love",
      icon: "♡",
      title: "관계: 표현의 온도가 관건",
      body: "상대를 배려하는 마음은 충분하지만 표현이 짧아 오해를 살 수 있습니다. 결론만 말하기보다 의도와 감정을 한 줄 더 덧붙이면 관계 피로도가 크게 줄어듭니다.",
    },
    {
      id: "health",
      icon: "⊕",
      title: "컨디션: 루틴이 곧 실력",
      body: "컨디션 변동이 생기면 판단력도 같이 흔들릴 수 있습니다. 수면 시간 고정, 수분 섭취, 주 3회 가벼운 유산소 같은 기본 루틴을 지키는 것이 운세 활용의 핵심입니다.",
    },
    {
      id: "action",
      icon: "→",
      title: "실전 조언: 지금 당장 할 3가지",
      body: "1) 이번 달 지출 상위 3개를 정리하세요. 2) 미루던 중요한 연락 1건을 오늘 보내세요. 3) 2주 단위 목표를 하나만 정해 완료 경험을 쌓으세요.",
    },
  ];

  return { headline, summary, sections };
}
