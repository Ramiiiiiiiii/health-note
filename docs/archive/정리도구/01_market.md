# 01. 시장조사

> 조사일: 2026-12-05 · 근거가 없는 내용은 **(가정)**으로 표시했어요.

## 1. 풀고 싶은 문제 (한 문장)

**정리가 서툰 디자이너는 수정 요청(메일 · 슬랙 · 피그마 코멘트 · 회의)과 그 요청으로 고친 파일 사이의 연결이 남지 않아서, 클라이언트가 "왜 이렇게 바꿨냐"고 물으면 30분~1시간을 뒤진다.**

같은 뿌리에서 나오는 다른 질문들
- "퍼블리셔한테 넘긴 거 맞아?" → 메일을 뒤져 10분
- "팀에 올린 게 최신이야?" → 작업 파일을 시간 순으로 하나씩 열어 봄

> 처음에는 "구조화를 못 해서 못 찾는다"로 시작했어요. 인터뷰를 하며 진짜 아픈 질문이 "**왜 이렇게 바꿨어?**"라는 걸 알고 다듬었어요. ([02 인터뷰](02_interview.md))
>
> 내 회사는 파일을 밖으로 공유할 수 없는 환경이라 특수한 편이에요. 하지만 클라이언트의 수정 요청을 받는 디자이너라면 어디서나 생기는 문제라고 보고, **문제는 일반형으로 잡았어요 (가정 — 인터뷰 2 · 3으로 확인).**

## 2. 이 문제가 얼마나 흔한가

| 출처 | 내용 | 주의할 점 |
| --- | --- | --- |
| Elastic 설문 (2021, 미국 직장인 1,000명) | 54%가 "이메일 답장보다 문서 찾는 데 시간을 더 쓴다". 재택 위주 직장은 60% | 검색 회사가 의뢰한 조사 |
| Glean 설문 (2022, 1,000명+) | 4명 중 1명이 하루 2시간 이상을 문서 · 정보 · 사람 찾기에 쓴다 | 검색 회사가 의뢰한 조사 |
| Slite 설문 (2026, 100명+) | 정보 찾기에 주당 평균 3.2시간 | 표본이 작음 |

→ "찾는 데 시간이 많이 든다"는 건 흔한 문제예요. 다만 **"수정 요청과 결과물의 연결"**을 직접 잰 조사는 찾지 못했어요. 이 부분은 인터뷰로 확인해야 해요.

## 3. 경쟁 · 대체 수단

### 이미 기록을 갖고 있는 도구 — "각자 일부만"

| 이름 | 갖고 있는 기록 | 못 하는 것 |
| --- | --- | --- |
| **메일** | 클라이언트 요청, 보낸 파일 | 요청 → 어떤 파일을 고쳤는지 연결 없음. 검색은 되지만 오래 걸림 (인터뷰: 10분~1시간) |
| **Slack** | 메시지 · 파일 공유, 검색 잘 됨 | 내 컴퓨터의 작업 파일과 연결 없음. 다른 채널 · 메일 요청은 모름 |
| **Figma** | 버전 기록, 코멘트, Dev Mode "Ready for dev" 표시 | 팀 Figma 안의 기록만. Figma 밖 파일(이미지 · PDF · 내보내기), 메일 · 회의 요청은 모름. 버전에 이름을 안 붙이면 찾기 어려움 **(가정)** |
| **회의 · 말** | — | **어디에도 남지 않음** |

→ **같이 작업하는 날**(팀 Figma에서 바로 작업)은 Figma · Slack으로 꽤 해결돼요.
→ **따로 작업하는 날**(내 쪽에서 작업하고 정리본만 올림)이나 **요청이 여러 곳으로 올 때**는 아무도 전체를 잇지 못해요.

### 파일 정리 도구

| 이름 | 방식 | 가격 (참고용) | 내 문제와 안 맞는 점 |
| --- | --- | --- | --- |
| **Hazel** (Mac) | 내가 만든 규칙으로 폴더 자동 정리 | 1회 $42 내외 | 규칙을 **내가** 설계해야 함. 요청 · 이력 개념 없음 |
| **Sparkle** (Mac, Every) | AI가 다운로드 · 바탕화면 자동 분류 | 월 $5 / 연 $50 내외 (2026년 4월 개편 후 바뀌었을 수 있음) | 파일 **종류**로 분류. 왜 바뀌었는지는 모름 |
| **Eagle** | 디자이너용 레퍼런스 · 에셋 관리 | 1회 $29.95 (기기 2대) | 레퍼런스 수집에 강함. 작업 이력은 범위 밖 **(가정)** |
| 기타 AI 정리 앱 (Cosmos, Folder Organizer, File Vortex, FileMason, Orbit 등) | AI 자동 분류 | $4~$30 | 일반 "파일 청소". 디자인 작업 흐름 특화는 드묾 **(가정)** |

### 대시보드 · 업무 관리 도구

| 이름 | 방식 | 내 문제와 안 맞는 점 |
| --- | --- | --- |
| 노션 대시보드, Jira, Asana 등 | 한 화면에 모아 봄 | **내가 직접 채워야** 함 → 정리가 서툰 사람에겐 금방 멈춘 화면이 됨 **(가정)** |

## 4. 빈자리 (기회)

기존 도구는 모두 **한 곳의 기록**만 갖고 있거나, **내가 채워야** 해요.

**비어 있는 자리:** 메일 · 슬랙 · 피그마 · 회의로 흩어진 **수정 요청**과, 내 작업 파일 · 팀에 올린 파일을 **하나의 이력으로 잇는** 개인용 도구.
- 사람이 채우지 않고 **하루 두 번(출근 · 퇴근 전) 확인만** 한다.
- 2달 뒤 "왜 바꿨어?"에 **요청 원문 → 고친 버전 → 올린 날짜**를 바로 보여 준다.

**(가정 — 인터뷰 2 · 3으로 확인 필요)**

## 5. 인터뷰에서 확인할 것

- 다른 디자이너도 "왜 이렇게 바꿨냐"는 질문에 오래 걸리나? 슬랙 · 피그마를 써도 그런가?
- 수정 요청은 주로 어디로 오나? 회의 · 말로 오는 비율은?
- 작업 파일과 올린 파일을 따로 두는 날이 얼마나 되나?
- 돈을 내고 정리 도구를 써 본 적이 있나?

## 출처

- [Elastic — Finding business-critical files is a top challenge for workers](https://www.elastic.co/blog/finding-business-critical-files-is-a-top-challenge-for-workers-better-search-is-the-answer)
- [TechRepublic — More than 50% of office pros spend more time searching for files than on work](https://www.techrepublic.com/article/more-than-50-of-office-pros-spend-more-time-searching-for-files-than-on-work/)
- [Slite — Enterprise Search Survey Report 2026](https://slite.com/en/learn/enterprise-search-survey-findings)
- [Setapp — Best AI file organizer for Mac](https://setapp.com/ai/best-ai-file-organizer-for-mac)
- [Every — Introducing Sparkle](https://every.to/p/introducing-sparkle)
- [iGeeksBlog — Sparkle 정리 가이드 (가격)](https://www.igeeksblog.com/organize-mac-with-sparkle-ai/)
- [AlternativeTo — Hazel alternatives](https://alternativeto.net/software/hazel/?platform=mac)
- [Capterra — Eagle](https://www.capterra.com/p/184384/Eagle/reviews/1831706/)
- [Software Advice — Eagle](https://www.softwareadvice.com/cms/eagle-profile)
