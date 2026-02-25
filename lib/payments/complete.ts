import { getDb } from "../firebase/admin";
import { buildReportContent, type ReportFirstInfo, type ReportSection } from "../reports/content";

export type PaymentProvider = "mock" | "toss" | "coin";

export type PaymentMeta = {
  provider: PaymentProvider;
  orderId?: string;
  paymentKey?: string;
  amount?: number;
  confirmedAt?: string;
};

export class PaymentFlowError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

type CompletePaymentInput = {
  uid: string;
  memberId: string;
  payment: PaymentMeta;
};

type ReportDoc = {
  reportId: string;
  userId: string;
  memberId: string;
  title: string;
  summary: string;
  createdAt: string;
  status: "completed";
  payment: PaymentMeta;
  firstInfo: ReportFirstInfo;
  sections: ReportSection[];
};

export async function completeMemberPayment(input: CompletePaymentInput): Promise<{
  report: ReportDoc;
}> {
  const db = getDb();
  const { uid, memberId, payment } = input;

  const memberRef = db.collection("users").doc(uid).collection("members").doc(memberId);
  const memberSnap = await memberRef.get();

  if (!memberSnap.exists) {
    throw new PaymentFlowError("Member not found", 404);
  }

  const now = new Date().toISOString();
  await memberRef.set(
    {
      isPaid: true,
      updatedAt: now,
      lastPayment: {
        ...payment,
        confirmedAt: payment.confirmedAt || now,
      },
    },
    { merge: true },
  );

  const member = memberSnap.data() || {};
  const firstInfo = ((member as Record<string, unknown>).firstInfo || {}) as ReportFirstInfo;
  const name = String(firstInfo?.name || "고객");
  const generated = buildReportContent(firstInfo);

  const reportRef = db.collection("users").doc(uid).collection("reports").doc();
  const reportDoc: ReportDoc = {
    reportId: reportRef.id,
    userId: uid,
    memberId,
    title: generated.headline || `${name}님의 사주 해설`,
    summary: generated.summary,
    createdAt: now,
    status: "completed",
    payment: {
      ...payment,
      confirmedAt: payment.confirmedAt || now,
    },
    firstInfo,
    sections: generated.sections,
  };

  await reportRef.set(reportDoc, { merge: false });
  return { report: reportDoc };
}
