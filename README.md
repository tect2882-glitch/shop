# 바람상점

## 소개

바람상점은 교육용 쇼핑몰입니다. 상품 목록을 보고, 상품을 검색하고, 장바구니에 담을 수 있으며, 화이트 모드와 다크 모드를 선택할 수 있습니다. 실제 결제 기능은 없으며 개인정보를 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `README.md` | 프로젝트 소개와 실행 방법을 안내합니다. |
| `.env.example` | 환경 변수 예시를 보여 줍니다. |
| `.github/copilot-instructions.md` | 이 저장소에서 Copilot이 따를 작업 지침을 담고 있습니다. |
| `.github/workflows/ci.yml` | GitHub Actions에서 테스트를 실행하고, `main`에 푸시되면 GitHub Pages에 배포합니다. |
| `.gitignore` | Git에 올리지 않을 파일과 폴더를 정합니다. |
| `app.js` | 상품 화면, 검색, 장바구니 동작을 연결합니다. |
| `app.test.js` | 화면과 장바구니의 연결 동작을 시험합니다. |
| `cart.js` | 장바구니와 수량 검증, 합계를 계산합니다. |
| `docs/비밀값_점검표.md` | 비밀값을 확인하는 점검표입니다. |
| `docs/장애보고서_v2.md` | v2 수량 입력 장애와 조치 내용을 기록합니다. |
| `images/desk_scene.png` | 상품 화면에 쓰는 책상 사진입니다. |
| `images/mug_photo.png` | 머그컵 사진입니다. |
| `images/pouch_photo.png` | 파우치 사진입니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조입니다. |
| `package.json` | 프로젝트 정보와 실행·테스트 명령을 담고 있습니다. |
| `products.json` | 상품 정보를 담고 있습니다. |
| `search.js` | 상품명 검색을 처리합니다. |
| `storage.js` | 브라우저 저장 공간에 장바구니를 저장하고 불러옵니다. |
| `style.css` | 쇼핑몰 화면의 모양을 정합니다. |
| `t` | Git diff 형식의 텍스트 파일입니다. 파일의 용도는 확인 필요합니다. |
| `tests/cart.test.mjs` | 장바구니와 합계 계산을 시험합니다. |
| `tests/search.test.mjs` | 상품 검색을 시험합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 복원을 시험합니다. |

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청합니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 VS Code 터미널에서 `npm start`를 실행한 다음, 터미널에 표시된 로컬 서버 주소를 엽니다. PowerShell에서 `npm` 실행이 막히면 `npm.cmd start`를 사용합니다. `index.html`을 더블클릭해서 열지 마세요.

## 테스트

터미널에서 다음 명령을 실행합니다.

```powershell
npm test
```

PowerShell에서 `npm` 실행이 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd test
```

현재 테스트는 27개이며, 확인한 실행 결과 27개 모두 통과했습니다.

## 배포

배포 주소: [https://tect2882-glitch.github.io/shop/](https://tect2882-glitch.github.io/shop/)

요청된 Azure Static Web Apps 배포 설정은 확인이 필요합니다. 현재 `.github/workflows`에는 Azure 배포 파일이 없고, `ci.yml`은 GitHub Pages로 배포합니다. 따라서 Azure의 앱 위치(`app_location`), 출력 위치(`output_location`), `skip_app_build` 값은 확인 필요합니다.

## 장애 사례

[장애보고서 v2](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 브라우저에 표시되는 합계는 참고용입니다. 실제 서비스에서는 서버에서 합계를 다시 계산해야 합니다.
