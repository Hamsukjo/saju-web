"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";

function GuestResultContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const name = searchParams.get("name");
    const birthDate = searchParams.get("birthDate");

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    if (!name || !birthDate) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center p-6">
                <p className="mb-4 text-text-secondary">잘못된 접근입니다.</p>
                <Button onClick={() => router.push("/")}>홈으로 돌아가기</Button>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-blue" />
                <p className="text-base font-medium text-text-primary sm:text-lg">
                    {name}님의 사주를 분석하고 있습니다...
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-md px-4 py-4 sm:px-6 sm:py-6">
            <h1 className="mb-4 text-xl font-bold text-text-primary sm:mb-6 sm:text-2xl">
                {name}님의 2026년 요약 진단
            </h1>

            {/* Free Summary Card */}
            <Card className="mb-4 border-brand-blue/30 shadow-md sm:mb-6">
                <CardHeader className="bg-brand-blue/5 px-4 py-3 sm:px-6 sm:py-4">
                    <CardTitle className="text-base text-brand-blue sm:text-lg">핵심 키워드</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pt-3 sm:px-6 sm:pt-4">
                    <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 sm:text-sm">
                            #대기만성
                        </span>
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700 sm:text-sm">
                            #재물운상승
                        </span>
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-700 sm:text-sm">
                            #이동수
                        </span>
                    </div>
                    <p className="mt-3 text-base font-medium leading-relaxed text-text-primary sm:mt-4 sm:text-lg">
                        &quot;올해는 준비했던 일이 결실을 맺는 시기입니다. 다만 3월에는
                        인간관계에서...&quot;
                    </p>
                </CardContent>
            </Card>

            {/* Blurred Detailed Result (Paywall) */}
            <div className="relative overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
                <div className="select-none p-4 blur-sm filter sm:p-6">
                    <h3 className="mb-3 text-lg font-bold sm:mb-4 sm:text-xl">월별 상세 운세</h3>
                    <p className="mb-3 text-sm text-text-secondary sm:mb-4 sm:text-base">
                        1월에는 새로운 기회가 찾아옵니다. 동쪽에서 귀인이 나타나 도움을 줄
                        것입니다. 재물운은 평이하지만...
                    </p>
                    <div className="h-28 w-full rounded-lg bg-gray-100 sm:h-40" />
                    <p className="mt-3 text-sm text-text-secondary sm:mt-4 sm:text-base">
                        5월에는 건강에 유의해야 합니다. 과도한 업무로 인한 스트레스가...
                    </p>
                </div>

                {/* Unlock Overlay */}
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/60 p-4 backdrop-blur-[2px] sm:p-6">
                    <p className="mb-3 text-center text-base font-bold text-text-primary sm:mb-4 sm:text-lg">
                        남은 90%의 상세 내용을 확인하려면?
                    </p>
                    <Button
                        size="lg"
                        className="w-full max-w-[280px] animate-pulse text-base shadow-xl sm:text-lg"
                        onClick={() =>
                            alert("결제 페이지로 이동합니다 (추후 구현 예정)")
                        }
                    >
                        990원에 전체 리포트 보기
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function GuestResultPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-[60vh] items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-blue" />
                </div>
            }
        >
            <GuestResultContent />
        </Suspense>
    );
}
