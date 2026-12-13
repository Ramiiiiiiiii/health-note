import { Suspense } from "react";
import { sendLoginLink } from "./actions";
import { SubmitButton } from "./submit-button";

const ERRORS: Record<string, string> = {
  email: "이메일 주소를 다시 확인해 주세요.",
  send: "메일을 보내지 못했어요. 잠시 뒤 다시 눌러 주세요.",
  link: "로그인 링크가 안 열렸어요. 링크는 이 버튼을 누른 같은 브라우저에서 열어야 해요. 다시 받아 주세요.",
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
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-3xl font-bold">내 건강 노트</h1>

      {sent ? (
        <p className="rounded-xl bg-green-50 p-5 text-xl leading-relaxed">
          메일함을 확인해 주세요.
          <br />
          <b>방금 온 메일</b>의 로그인 링크를 <b>이 브라우저에서</b> 눌러 주세요.
          <br />
          <span className="text-lg text-gray-600">
            버튼을 또 누르면 앞에 온 메일의 링크는 쓸 수 없어요.
          </span>
        </p>
      ) : (
        <form action={sendLoginLink} className="flex flex-col gap-4">
          <label htmlFor="email" className="text-xl font-semibold">
            이메일
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="rounded-xl border-2 border-gray-300 p-4 text-xl"
          />
          <SubmitButton />
        </form>
      )}

      {error && <p className="text-lg text-red-600">{error}</p>}
    </main>
  );
}
