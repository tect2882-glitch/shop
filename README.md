# 바람상점

## 소개

바람상점은 교육용 쇼핑몰입니다. 상품 목록을 보고, 상품을 검색하고, 장바구니에 담고, 상품을 찜할 수 있습니다. 찜 목록과 장바구니는 각각 별도 페이지에서 확인하며 브라우저 저장 공간에 보관합니다. 화이트 모드와 다크 모드도 선택할 수 있습니다. 실제 결제 기능은 없으며 개인정보를 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `README.md` | 프로젝트 소개와 실행 방법을 안내합니다. |
| `.env.example` | 환경 변수 예시를 보여 줍니다. |
| `.github/copilot-instructions.md` | 이 저장소에서 Copilot이 따를 작업 지침을 담고 있습니다. |
| `.github/workflows/ci.yml` | GitHub Actions에서 테스트를 실행하고, `main`에 푸시되면 GitHub Pages에 배포합니다. |
| `.gitignore` | Git에 올리지 않을 파일과 폴더를 정합니다. |
| `app.js` | 상품 목록, 검색, 찜과 장바구니 담기를 연결합니다. |
| `app.test.js` | 상품 화면, 검색, 정렬·보기 전환, 찜 저장, 테마 동작을 시험합니다. |
| `cart-page.js` | 장바구니 페이지와 수량 변경, 삭제, 합계를 처리합니다. |
| `cart.html` | 장바구니 페이지 구조를 정의합니다. |
| `cart.js` | 장바구니와 수량 검증, 합계를 계산합니다. |
| `docs/비밀값_점검표.md` | 비밀값을 확인하는 점검표입니다. |
| `docs/장애보고서_v2.md` | v2 수량 입력 장애와 조치 내용을 기록합니다. |
| `images/ceramic_vase.jpg` | Unsplash의 도자기 화병 사진입니다. |
| `images/coffee_tray.jpg` | Unsplash의 커피 트레이 사진입니다. |
| `images/desk_scene.png` | 상품 화면에 쓰는 책상 사진입니다. |
| `images/glass_cup.jpg` | Unsplash의 유리 커피 서버 사진입니다. |
| `images/hand_sanitizer.jpg` | Unsplash의 손 세정제 사진입니다. |
| `images/hand_towels.jpg` | Unsplash의 핸드 타월 사진입니다. |
| `images/mug_photo.png` | 머그컵 사진입니다. |
| `images/pouch_photo.png` | 파우치 사진입니다. |
| `images/reed_diffuser.jpg` | Unsplash의 리드 디퓨저 사진입니다. |
| `images/soy_candle.jpg` | Unsplash의 소이 캔들 사진입니다. |
| `favorites-page.js` | 찜 페이지, 찜 해제, 장바구니 담기를 처리합니다. |
| `favorites.html` | 찜한 상품 페이지 구조를 정의합니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조입니다. |
| `package.json` | 프로젝트 정보와 실행·테스트 명령을 담고 있습니다. |
| `products.json` | 상품 정보를 담고 있습니다. |
| `product-card.js` | 상품 카드를 만듭니다. |
| `search.js` | 상품명 검색을 처리합니다. |
| `site.js` | 공통 화면 모드 버튼을 처리합니다. |
| `storage.js` | 브라우저 저장 공간에 장바구니와 찜 목록을 저장하고 불러옵니다. |
| `style.css` | 쇼핑몰 화면의 모양을 정합니다. |
| `t` | Git diff 형식의 텍스트 파일입니다. 파일의 용도는 확인 필요합니다. |
| `tests/cart.test.mjs` | 장바구니와 합계 계산을 시험합니다. |
| `tests/cart-page.test.mjs` | 장바구니 페이지 렌더링과 수량 변경을 시험합니다. |
| `tests/products.test.mjs` | 상품 수와 가격 범위를 확인합니다. |
| `tests/search.test.mjs` | 상품 검색을 시험합니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 복원을 시험합니다. |

## 상품 사진 출처

추가한 상품 사진은 Unsplash 사진을 사용했습니다.

- 소이 캔들 — [Hanna Balan](https://unsplash.com/@fu_psi), [Unsplash 사진](https://unsplash.com/photos/white-round-ceramic-plate-with-white-powder-Tig3Z5z66Xo)
- 미니 화병 — [WARION Taipei](https://unsplash.com/@wariontaipei), [Unsplash 사진](https://unsplash.com/photos/minimalist-photography-of-two-white-ceramic-vases-8QIAj5tHDdc)
- 유리 커피 서버 — [Roberto Rentería](https://unsplash.com/@renteriaroberto), [Unsplash 사진](https://unsplash.com/photos/glass-coffee-carafe-and-grey-mug-GeluL0Eb61g)
- 손 세정제 — [Austin Piwinski](https://unsplash.com/@piwinskiaustin), [Unsplash 사진](https://unsplash.com/photos/blue-and-white-perfume-bottle-fCHJduaMBvE)
- 원목 커피 트레이 — [Anna](https://unsplash.com/@greenmood), [Unsplash 사진](https://unsplash.com/photos/a-cup-of-coffee-and-a-book-on-a-tray-RtQYJr1s3Rs)
- 리드 디퓨저 — [Chamfjord.](https://unsplash.com/@chamfjord), [Unsplash 사진](https://unsplash.com/photos/a-reed-diffuser-casts-shadows-on-a-neutral-background-9eIdcvHp1Ec)
- 핸드 타월 — [engin akyurt](https://unsplash.com/@enginakyurt), [Unsplash 사진](https://unsplash.com/photos/a-pile-of-colorful-towels-sitting-on-top-of-a-table-eHi_hGU_dBk)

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

현재 테스트는 31개이며, 확인한 실행 결과 31개 모두 통과했습니다.

## 배포

배포 주소: [https://tect2882-glitch.github.io/shop/](https://tect2882-glitch.github.io/shop/)

요청된 Azure Static Web Apps 배포 설정은 확인이 필요합니다. 현재 `.github/workflows`에는 Azure 배포 파일이 없고, `ci.yml`은 GitHub Pages로 배포합니다. 따라서 Azure의 앱 위치(`app_location`), 출력 위치(`output_location`), `skip_app_build` 값은 확인 필요합니다.

## 장애 사례

[장애보고서 v2](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 브라우저에 표시되는 합계는 참고용입니다. 실제 서비스에서는 서버에서 합계를 다시 계산해야 합니다.
