export default function PrivacyPage() {
    return (
        <div className="px-4 py-8 sm:px-6">
            <h1 className="mb-4 text-xl font-bold text-text-primary">
                개인정보처리방침
            </h1>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
                <p>수집 항목, 이용 목적, 보관 기간, 파기 절차를 안내합니다.</p>
                <p className="rounded-xl bg-bg-base p-4 text-xs">
                    사주 분석에 사용된 개인정보(이름, 생년월일)는 분석 완료 후 안전하게
                    보관되며, 사용자 요청 시 즉시 삭제됩니다.
                </p>
            </div>
        </div>
    );
}
