[1mdiff --git a/.github/copilot-instructions.md b/.github/copilot-instructions.md[m
[1mindex 91be351..b8f6fec 100644[m
[1m--- a/.github/copilot-instructions.md[m
[1m+++ b/.github/copilot-instructions.md[m
[36m@@ -3,3 +3,14 @@[m
 - 작업이 끝나면 바뀐 파일과 바뀐 내용을 한 줄씩 알려 줘.[m
 - 내가 "올려 줘"라고 하면 커밋하고 GitHub에 push까지 하고, 끝났는지 확인해서 알려 줘.[m
 - 파일 삭제, git reset, git push --force는 먼저 나에게 물어봐.[m
[32m+[m
[32m+[m[32m## 프로젝트[m
[32m+[m[32m- 바람상점 교육용 쇼핑몰. 순수 HTML, CSS, JavaScript(ES 모듈). 빌드 단계 없음.[m
[32m+[m
[32m+[m[32m## 규칙[m
[32m+[m[32m- 가격 계산은 cart.js 의 함수에서만 해. 화면 코드(app.js)에서 직접 계산하지 마.[m
[32m+[m[32m- 화면에 보이는 글자는 textContent 로 넣어. innerHTML 은 쓰지 마.[m
[32m+[m[32m- 가격은 원 단위 정수, 수량은 1~99 정수야.[m
[32m+[m
[32m+[m[32m## 테스트[m
[32m+[m[32m- 코드를 바꾼 뒤에는 npm test 를 실행해.[m
