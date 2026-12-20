// 화면이 바뀌는 동안 바로 보여 주는 안내 (서버 응답을 기다리는 사이 빈 화면이 안 되게)
export default function Loading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-md py-20" role="status" aria-live="polite">
      <span className="size-10 animate-spin rounded-full border-4 border-muted border-t-primary" aria-hidden />
      <p className="text-body text-muted-foreground">잠시만요…</p>
    </div>
  );
}
