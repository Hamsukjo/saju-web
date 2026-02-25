export default function TermsPage() {
    return (
        <div className="px-4 py-8 sm:px-6">
            <h1 className="mb-4 text-xl font-bold text-text-primary">이용약관</h1>
            <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
                <p>서비스 이용 조건, 책임 한계, 분쟁 해결 기준을 안내합니다.</p>
                <p className="rounded-xl bg-bg-base p-4 text-xs">
                    본 서비스는 오락 및 참고 목적으로만 제공되며, 의학적·법적 조언을
                    대체하지 않습니다.
                </p>
            </div>
        </div>
    );
}
