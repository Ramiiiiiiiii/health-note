import { createCn } from "cn/config"

// 우리 글자 크기 토큰(docs/design.md 2-2)을 "글자 크기"로 알려 줘요.
// 안 알려 주면 text-title을 색으로 착각해서 버튼 글자색(text-primary-foreground)을 지워 버려요.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["caption", "body", "title", "headline", "display"] }],
    },
  },
})
