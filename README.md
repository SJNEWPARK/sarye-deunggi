# 사례로 쓰는 상업등기 신청서 · 상업등기 길잡이

가상 회사의 사례 59개를 따라가며 대법원 양식으로 법인등기 신청서를 채워 보는 **전자책**과,
등기를 고르고 사안 조건을 누르면 **첨부서류·등록면허세·신청수수료·등기 기한**이 나오는 **길잡이 프로그램**을
모두 무료로 공개합니다. 회원가입이나 이용코드 없이 바로 쓰면 됩니다.

> 2026. 11. 21. 현재 법령·규칙·등기예규·선례와 대법원 인터넷등기소 신청서 안내 기준

## 바로 쓰기

| | |
|---|---|
| **길잡이 프로그램** | <https://sjnewpark.github.io/sarye-deunggi/> |
| **본책 PDF** (353쪽) | [사례로 쓰는 상업등기 신청서 내려받기](https://sjnewpark.github.io/sarye-deunggi/pdf/sarye-deunggi-book.pdf) |
| **별책 PDF** (453쪽) | [법인등기 신청서 양식집 내려받기](https://sjnewpark.github.io/sarye-deunggi/pdf/sarye-deunggi-forms.pdf) |

프로그램은 PC와 휴대폰 브라우저에서 모두 열립니다. 설치할 것은 없습니다.

## 무엇이 들어 있나

- **사례 59개**: 주식회사와 유한회사 법인등기 43종. 임원 변경부터 본점·지점, 증자·감자, 사채, 설립, 정관 변경, 합병·분할·조직변경, 해산·청산·계속까지 다룹니다.
- **조건별 첨부서류**: 중임·사임, 관할 외 이전, 제3자배정 같은 조건을 누르면 그 사안에 필요한 서류만 남습니다. 서류마다 누가 준비하는지와 근거 조문이 붙습니다.
- **공과금과 기한 계산**: 대도시 중과, 최저세액, 방문·전자신청 수수료, 초일 산입, 주말·공휴일 이월까지 반영합니다.
- **대법원 양식 작성례**: 인터넷등기소 공식 양식에 가상 사례를 채운 신청서 이미지 139쪽, 의사록·통지서·공고문 등 서식 작성례 75개를 담았습니다.
- **양식 찾기**: 법인등기 신청서 양식 191종을 이름이나 첨부서류로 찾습니다.

## 알려 드립니다

이 책과 프로그램은 일반적인 실무 정보입니다. 개별 사건의 법률 자문이 아니고, 등기서류 작성·제출을 대행하는 서비스도 아닙니다.
실제 신청 전에는 관할 등기소 안내와 최신 법령·양식을 다시 확인하고, 필요하면 법무사·변호사에게 확인하세요.
사례의 회사·사람·날짜·금액은 모두 가상입니다. 신청서 양식의 출처는 대법원 인터넷등기소입니다.

## 틀린 곳 제보

법령이 바뀌었거나 틀린 곳을 발견하면 [이슈](https://github.com/SJNEWPARK/sarye-deunggi/issues)로 알려 주세요.
사례 번호(예: 사례 14)나 프로그램 화면 이름을 함께 적어 주시면 빨리 고칠 수 있습니다.

## 라이선스

| 대상 | 라이선스 |
|---|---|
| 책(PDF), 원고(`src/core.js`, `src/cases*.js`의 설명·사례 문장), 작성례 이미지(`forms/`, `forms_book/`) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ko) (저작자표시-비영리) — [LICENSE-CONTENT.md](LICENSE-CONTENT.md) |
| 프로그램 코드(`src/app.js`, `src/style.css`, `build.js`, `tools/`, `tests/`) | [MIT](LICENSE) |
| 대법원 인터넷등기소 양식·첨부서면 예시(`lib_in/`, `forms_in/`, `lib/`, `blank/`) | 대법원 인터넷등기소 자료이며 이 저장소의 라이선스 대상이 아닙니다 |

지은이와 책 이름을 밝히면 비영리 목적으로 자유롭게 복제·배포·수정할 수 있습니다.

---

## 직접 빌드하기 (개발자용)

필요한 것: Node.js 18 이상, Python 3(`pip install pymupdf pillow numpy`), Google Chrome(헤드리스 인쇄용), 한글 글꼴 Noto Sans CJK KR.

```sh
node build.js                    # 원고 → docs/(프로그램 사이트) · book/book.html · book/byeol.html
node tests/test_cases.js         # 사례 59개의 공과금·기한 검산과 조건 무작위 점검

# 책 PDF (차례 쪽번호를 넣으려고 두 번 인쇄합니다)
python3 tools/book_pdf.py docs/pdf/sarye-deunggi-book.pdf
google-chrome --headless=new --no-sandbox --no-pdf-header-footer \
  --print-to-pdf="$PWD/docs/pdf/sarye-deunggi-forms.pdf" "file://$PWD/book/byeol.html"
```

`docs/`는 그대로 정적 호스팅(GitHub Pages, Netlify 등)에 올리면 됩니다. 빌드 단계가 없습니다.

### 작성례 이미지와 양식 색인 다시 만들기

원고(`src/`)의 사례를 고쳤다면 작성례 이미지를 다시 만듭니다.

```sh
node tools/forms/export_attach.js          # 사례별 첨부서면 목록 → forms/attach.json
cd tools/forms && python3 make_forms.py && python3 make_forms2.py && python3 make_forms3.py && cd ../..
```

양식 191종 색인(`src/library.json`, `lib/`, `blank/ex_*`)과 사례 양식 안내(`src/guides.json`, `blank/blank_*`)는 아래로 다시 만듭니다.

```sh
python3 tools/library/build_library.py lib_in/forms src/library.json lib_in/ex blank lib
cd tools/library && python3 build_guides.py && cd ../..
```

### 폴더 구조

| 폴더 | 내용 |
|---|---|
| `src/` | 원고와 프로그램. `core.js`(공통·제1편·부록), `cases1~9.js`(편별 원고), `app.js`(화면), `style.css` |
| `docs/` | 빌드된 프로그램 사이트와 책 PDF(GitHub Pages가 이 폴더를 공개) |
| `forms/`, `forms_book/` | 사례 신청서 작성례 이미지(프로그램용 · 책용 위아래 분할) |
| `lib/`, `blank/` | 양식 찾기용 빈 양식 이미지 · 첨부서면 예시 |
| `forms_in/`, `lib_in/` | 대법원 인터넷등기소에서 내려받은 원본 양식 PDF |
| `tools/` | 책 PDF 출력, 작성례 이미지 생성, 양식 색인 생성 |
| `tests/` | 사례 검산 |
