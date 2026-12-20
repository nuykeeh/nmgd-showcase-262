# NMGD Showcase 2026-2

대구가톨릭대학교 뉴미디어&게임디자인과(NMGD) 2026년 2학기 온라인 과제전 사이트 시안.
지금 들어 있는 작품은 모두 가짜 데이터다.

- 시안 주소: https://nuykeeh.github.io/nmgd-showcase-262/
- 만든 방식: [Astro](https://astro.build) 정적 사이트. 빌드하면 `dist/` 에 HTML·CSS·이미지가 나온다.

## 실행

```bash
npm install
npm run dev      # 개발 서버 http://localhost:4321/nmgd-showcase-262/
npm run build    # dist/ 생성
npm run preview  # 빌드 결과 확인
```

Node 22.23 이상이 필요하다.

## 화면 구성

| 주소 | 내용 |
|---|---|
| `/` | 전체 작품 그리드. 학년·과목·분야 필터와 검색. 필터 상태가 주소에 남는다 (`?grade=2&subject=digital-video&field=video&q=이름`). PC에서는 드래그 보기(`?view=canvas`)도 있다 |
| `/works/<id>/` | 작품 상세. 한 줄 소개, 설명, 분야, 영상, 긴 이미지, 이전/다음 작품, 같은 학생의 다른 작품, 같은 과목 작품 |
| `/subjects/<slug>/` | 과목 페이지. 과목 그래픽, 담당 교수, 작품 목록 |
| `/about/` | 과제전 소개, 학년별 과목, 만든 사람들 |
| `/awards/` | 올해의 학생, 과목별 우수상 |

## 자료 넣는 법

자료는 `src/data/` 의 JSON 네 개와 `src/assets/works/` 의 이미지로 관리한다. 상세 페이지는 자동으로 만들어진다.

| 파일 | 내용 |
|---|---|
| `src/data/site.json` | 과제전 제목, 소개 문구, 올해의 학생, 만든 사람들, 학과 정보 |
| `src/data/subjects.json` | 과목 (순서대로 표시). `slug` 는 주소에 쓰이는 영문 이름 |
| `src/data/fields.json` | 분야 필터 목록 |
| `src/data/works.json` | 작품 목록 |

작품 하나는 이렇게 적는다.

```json
{
  "id": "001",
  "title": "작품 제목",
  "students": ["학생 이름"],
  "subject": "interaction-design",
  "fields": ["interaction", "uxui"],
  "summary": "한 줄 소개",
  "description": "작품 설명 (없으면 빈 문자열)",
  "thumb": "thumb.jpg",
  "images": ["detail-1.jpg", "detail-2.jpg"],
  "youtube": "유튜브 영상 ID (없으면 빈 문자열)",
  "award": "우수상 (없으면 빈 문자열)"
}
```

이미지는 `src/assets/works/<id>/` 에 넣는다. 빌드할 때 WebP로 변환하고 크기별로 만들어 지연 로딩한다.

- 썸네일은 4:3 으로 잘려 보인다. 1200×900 정도면 충분하다
- 상세 이미지는 가로 1600px 이하로 줄여서 넣는다. 세로가 16000px을 넘으면 WebP로 변환할 수 없으니 여러 장으로 나눈다
- 원본 영상과 고용량 원본은 저장소에 넣지 않는다. 영상은 유튜브에 올리고 ID만 적는다

`subject`·`fields` 값이 JSON에 없는 이름이거나 이미지 파일이 없으면 빌드가 멈추고 어느 작품인지 알려 준다.

### 가짜 데이터 다시 만들기

```bash
npm run fake   # works.json 과 src/assets/works/ 를 덮어쓴다. 실제 자료가 들어온 뒤에는 쓰지 않는다
```

## 디자인 바꾸기

색·서체·간격은 `src/styles/tokens.css` 에 변수로 모여 있다. 포스터가 나오면 이 파일부터 바꾼다.
과목 그래픽은 `src/components/SubjectMark.astro`, 공유 미리보기 기본 이미지는 `public/og-default.png` 다.

## 배포

### GitHub Pages (시안)

`main` 에 올리면 `.github/workflows/deploy.yml` 이 빌드해서 배포한다.

### 카페24 (실제 오픈)

주소를 바꿔서 빌드한 뒤 `dist/` 안의 파일을 FTP로 올린다.

```bash
SITE_URL=https://showcase262.nmgd.kr BASE_PATH=/ npm run build
```

`SITE_URL` 은 공유 미리보기(og) 이미지의 절대 주소에 쓰이므로 실제 주소와 같아야 한다.
