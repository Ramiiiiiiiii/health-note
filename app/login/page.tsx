import { Suspense } from "react";
import { sendLoginLink, signInWithKakao } from "./actions";
import { SubmitButton } from "./submit-button";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/notice";
import { MessageCircle } from "lucide-react";
import { PageHeader, Screen } from "@/components/page-header";

const ERRORS: Record<string, string> = {
  email: "이메일 주소를 다시 확인해 주세요.",
  send: "메일을 보내지 못했어요. 잠시 뒤 다시 눌러 주세요.",
  link: "로그인 링크가 오래됐거나 이미 쓰였어요. 다시 받아서 가장 최근 메일의 링크를 눌러 주세요.",
  kakao: "카카오 로그인을 시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.",
  limit: "메일은 1분에 한 번만 보낼 수 있어요. 이미 받은 메일이 있으면 그 메일의 링크를 눌러 주세요. 새 메일이 필요하면 1분 뒤에 한 번만 눌러 주세요.",
};

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Suspense>
      <LoginContent {...props} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const sent = params.sent === "1";
  const error = typeof params.error === "string" ? ERRORS[params.error] : null;

  return (
    <Screen>
      <PageHeader title="카카오로 바로 시작해요" sub="카카오톡 계정으로 들어가요. 비밀번호는 없어요." back={false} />

      <form action={signInWithKakao} className="pt-sm">
        <button
          type="submit"
          className="flex min-h-[68px] w-full items-center justify-center gap-sm rounded-button bg-kakao text-title font-semibold text-kakao-foreground active:opacity-85"
        >
          <MessageCircle aria-hidden className="size-7 fill-current" strokeWidth={0} />
          카카오로 시작하기
        </button>
      </form>

      <details className="rounded-card bg-surface p-lg" open={sent || params.error === "email" || params.error === "limit" || params.error === "send"}>
        <summary className="cursor-pointer text-body font-semibold">카카오가 없으면: 이메일로 로그인</summary>
        <div className="mt-md flex flex-col gap-md">
          {sent ? (
            <Notice tone="done">
              메일함을 확인해 주세요.
              <br />
              <b>방금 온 메일</b>의 로그인 링크를 눌러 주세요.
              <br />
              <span className="text-caption text-foreground">
                버튼을 또 누르면 앞에 온 메일의 링크는 쓸 수 없어요. 링크가 열린 브라우저에서 로그인돼요.
              </span>
            </Notice>
          ) : (
            <form action={sendLoginLink} className="flex flex-col gap-md">
              <p className="text-body">
                이메일을 적으면 <b>로그인 링크</b>를 보내 드려요. 비밀번호는 없어요.
              </p>
              <label htmlFor="email" className="text-body font-semibold">
                이메일
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="예: mom@gmail.com"
                className="bg-muted"
                aria-invalid={params.error === "email" ? true : undefined}
              />
              <SubmitButton />
            </form>
          )}
        </div>
      </details>

      {error && <Notice tone="error">{error}</Notice>}

      <Link href="/welcome" className={buttonVariants({ variant: "ghost", size: "sm", className: "mt-auto" })}>
        어떤 앱인지 먼저 보기
      </Link>
    </Screen>
  );
}
