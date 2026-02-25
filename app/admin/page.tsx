export default function AdminPage() {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
            <span className="mb-4 text-5xl">🔐</span>
            <h1 className="mb-2 text-xl font-bold text-text-primary">관리자</h1>
            <p className="text-sm text-text-secondary">
                관리자 전용 대시보드입니다.
            </p>
            <p className="mt-4 rounded-full bg-red-50 px-4 py-2 text-xs font-medium text-red-400">
                권한이 필요합니다
            </p>
        </div>
    );
}
