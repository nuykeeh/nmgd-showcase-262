// 시안용 가짜 작품 데이터와 자리표시 이미지를 만든다.
// 실제 자료가 들어오면 src/data/works.json 과 src/assets/works/ 를 실제 내용으로 바꾸고 이 스크립트는 쓰지 않는다.
//   node scripts/make-fake.mjs
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const subjects = JSON.parse(await readFile(path.join(root, 'src/data/subjects.json'), 'utf8'));

// 같은 결과가 나오도록 시드 고정
let seed = 262;
const rand = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const int = (min, max) => min + Math.floor(rand() * (max - min + 1));
const shuffle = (arr) => arr.map((v) => [rand(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

const subjectFields = {
  'storytelling-design': ['graphic', 'video'],
  'digital-design-literacy': ['graphic', 'uxui'],
  'digital-typeface': ['type'],
  'digital-formative': ['3d', 'graphic'],
  'computer-graphics-2': ['3d', 'graphic'],
  'digital-content-design-1': ['game', 'graphic'],
  'entertainment-design-1': ['game', '3d'],
  'digital-design-1': ['uxui', 'branding'],
  'digital-video': ['video'],
  'interaction-design': ['interaction', 'uxui'],
  'branding-new-media': ['branding', 'video'],
  'digital-design-2': ['uxui', 'branding'],
  'advanced-digital-expression': ['3d', 'video', 'interaction'],
};

const surnames = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍'];
const given1 = ['민', '서', '지', '하', '도', '예', '수', '유', '채', '시', '현', '윤', '주', '은', '태', '다', '승', '가', '나', '우'];
const given2 = ['준', '연', '윤', '원', '린', '아', '빈', '희', '진', '율', '은', '호', '경', '솔', '온', '람', '결', '인', '영', '하'];
const makeName = () => pick(surnames) + pick(given1) + pick(given2);

// 학년마다 학생 풀을 두어 한 학생이 여러 과목에 작품을 내도록 한다
const pools = { 1: [], 2: [], 3: [] };
for (const g of [1, 2, 3]) {
  const set = new Set();
  while (set.size < 22) set.add(makeName());
  pools[g] = [...set];
}

const titleA = ['밤의', '작은', '푸른', '느린', '떠다니는', '잃어버린', '보통의', '두 번째', '조용한', '낯선', '오래된', '반짝이는', '흩어진', '투명한', '마지막'];
const titleB = ['정원', '도시', '신호', '기록', '파도', '방', '궤도', '목소리', '지도', '계절', '여름', '산책', '조각', '편지', '섬'];

const summaries = {
  game: ['혼자 사는 고양이의 하루를 따라가는 퍼즐 어드벤처 게임', '빛을 모아 길을 여는 2D 플랫포머', '기억을 되찾기 위해 섬을 탐험하는 탐색형 게임', '두 사람이 함께 푸는 협동 퍼즐 게임'],
  uxui: ['동네 도서관 좌석을 예약하는 모바일 서비스', '혼자 사는 사람들을 위한 식단 기록 앱', '분리배출 방법을 알려 주는 생활 도우미 앱', '전시 관람 동선을 안내하는 웹 서비스'],
  branding: ['지역 시장을 새롭게 소개하는 브랜드 아이덴티티', '작은 카페의 로고와 패키지 디자인', '독립 출판사를 위한 브랜드 시스템', '로컬 음악 축제의 아이덴티티와 홍보물'],
  '3d': ['일상 사물을 재구성한 3D 조형 연작', '가상의 행성을 모델링한 3D 일러스트', '캐릭터와 공간을 함께 설계한 3D 씬', '빛과 재질을 실험한 3D 렌더링'],
  video: ['도시의 소리를 기록한 짧은 영상', '손글씨가 움직이는 모션그래픽', '한 사람의 아침을 담은 단편 영상', '계절의 색을 따라가는 뮤직비디오'],
  graphic: ['기억 속 장소를 그린 일러스트 연작', '감정을 도형으로 옮긴 포스터 시리즈', '동화를 다시 쓴 그림책', '데이터를 시각화한 인포그래픽'],
  type: ['곡선과 직선을 섞은 한글 디스플레이 서체', '모듈로 조립하는 실험적 레터링', '손글씨에서 출발한 영문 서체', '좁은 화면을 위한 한글 제목용 서체'],
  interaction: ['손동작으로 소리를 그리는 인터랙티브 설치', '관람객의 움직임에 반응하는 미디어월', '센서로 식물의 상태를 보여 주는 장치', '웹캠으로 표정을 읽는 인터랙티브 웹'],
};

const palettes = [
  ['#f2efe6', '#1b1b1b', '#ff5b2e'],
  ['#1d2b53', '#f4f1de', '#ffcc00'],
  ['#e9f1ec', '#0f3d2e', '#3ad18a'],
  ['#fbe3e8', '#3b1f2b', '#ff3d7f'],
  ['#e8ecff', '#121a4a', '#3a2cff'],
  ['#111111', '#f5f5f5', '#00e0c6'],
  ['#fff4d6', '#2b2118', '#ff8a00'],
  ['#dfe7f2', '#1e2a38', '#5c7cfa'],
  ['#f0e6ff', '#24123d', '#9b5cff'],
  ['#e6f4f1', '#0e2f36', '#ff6f59'],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function shapes(w, h, [bg, fg, ac], density = 1) {
  const out = [];
  const kind = int(0, 4);
  if (kind === 0) {
    out.push(`<circle cx="${w * (0.3 + rand() * 0.4)}" cy="${h * (0.3 + rand() * 0.4)}" r="${Math.min(w, h) * (0.25 + rand() * 0.15)}" fill="${ac}"/>`);
    out.push(`<rect x="${w * 0.1}" y="${h * 0.62}" width="${w * 0.8}" height="${h * 0.06}" fill="${fg}"/>`);
  } else if (kind === 1) {
    const n = int(4, 7);
    for (let i = 0; i < n; i++) out.push(`<rect x="${(w / n) * i}" y="${h * rand() * 0.5}" width="${w / n - 8}" height="${h}" fill="${i % 2 ? fg : ac}" opacity="${0.6 + rand() * 0.4}"/>`);
  } else if (kind === 2) {
    const step = Math.round(Math.min(w, h) / 9);
    for (let x = step; x < w; x += step) for (let y = step; y < h; y += step) {
      if (rand() < 0.55) out.push(`<circle cx="${x}" cy="${y}" r="${step * (0.12 + rand() * 0.3)}" fill="${rand() < 0.2 ? ac : fg}"/>`);
    }
  } else if (kind === 3) {
    out.push(`<polygon points="${w * 0.15},${h * 0.85} ${w * 0.5},${h * 0.12} ${w * 0.85},${h * 0.85}" fill="${ac}"/>`);
    out.push(`<circle cx="${w * 0.5}" cy="${h * 0.6}" r="${Math.min(w, h) * 0.14}" fill="${bg}"/>`);
  } else {
    for (let i = 0; i < 6 * density; i++) {
      const r = Math.min(w, h) * (0.08 + rand() * 0.3);
      out.push(`<circle cx="${rand() * w}" cy="${rand() * h}" r="${r}" fill="none" stroke="${i % 3 ? fg : ac}" stroke-width="${6 + rand() * 18}"/>`);
    }
  }
  return out.join('');
}

function thumbSvg(work, pal) {
  const [w, h] = [1200, 900];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="${pal[0]}"/>
    ${shapes(w, h, pal)}
    <text x="40" y="${h - 40}" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700" fill="${pal[1]}">NMGD 26-2 / No.${esc(work.id)}</text>
  </svg>`;
}

function detailSvg(work, pal) {
  const w = 1600;
  const blocks = [];
  let y = 0;
  // 첫 화면
  blocks.push(`<rect y="0" width="${w}" height="1200" fill="${pal[0]}"/>`);
  blocks.push(`<g>${shapes(w, 1200, pal)}</g>`);
  blocks.push(`<text x="96" y="1100" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="700" fill="${pal[1]}">No.${esc(work.id)}</text>`);
  y = 1200;
  const sections = int(3, 5);
  for (let s = 0; s < sections; s++) {
    // 글 영역
    const textH = 520;
    blocks.push(`<rect y="${y}" width="${w}" height="${textH}" fill="#ffffff"/>`);
    blocks.push(`<rect x="96" y="${y + 120}" width="${360}" height="28" fill="${pal[2]}"/>`);
    for (let l = 0; l < 6; l++) blocks.push(`<rect x="96" y="${y + 200 + l * 44}" width="${700 + rand() * 600}" height="16" fill="#d9d9d9"/>`);
    y += textH;
    // 그림 영역
    const imgH = int(700, 1000);
    const sub = shuffle(palettes)[0];
    blocks.push(`<rect y="${y}" width="${w}" height="${imgH}" fill="${sub[0]}"/>`);
    blocks.push(`<g transform="translate(0 ${y})">${shapes(w, imgH, [sub[0], sub[1], pal[2]])}</g>`);
    y += imgH;
  }
  // 색상 견본 띠
  blocks.push(`<rect y="${y}" width="${w}" height="320" fill="#ffffff"/>`);
  pal.forEach((c, i) => blocks.push(`<rect x="${96 + i * 300}" y="${y + 80}" width="260" height="160" fill="${c}" stroke="#ddd"/>`));
  y += 320;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${y}">${blocks.join('')}</svg>`;
}

function ogSvg() {
  const [w, h] = [1200, 630];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="#f6f5f1"/>
    <circle cx="980" cy="200" r="150" fill="#3a2cff"/>
    <rect x="820" y="390" width="320" height="56" fill="#111"/>
    <rect x="900" y="470" width="240" height="56" fill="#ff5b2e"/>
    <text x="72" y="250" font-family="Helvetica, Arial, sans-serif" font-size="96" font-weight="800" fill="#111">NMGD</text>
    <text x="72" y="350" font-family="Helvetica, Arial, sans-serif" font-size="96" font-weight="800" fill="#111">SHOWCASE</text>
    <text x="72" y="450" font-family="Helvetica, Arial, sans-serif" font-size="96" font-weight="800" fill="#3a2cff">2026-2</text>
    <text x="72" y="560" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#555">New Media &amp; Game Design, Daegu Catholic University</text>
  </svg>`;
}

// ---- 작품 데이터 만들기 ----
const works = [];
let no = 1;
for (const subject of subjects) {
  const count = int(3, 6);
  const fields = subjectFields[subject.slug];
  for (let i = 0; i < count; i++) {
    const id = String(no++).padStart(3, '0');
    const team = rand() < 0.15 ? int(2, 3) : 1;
    const students = shuffle(pools[subject.grade]).slice(0, team);
    const main = pick(fields);
    const workFields = [main, ...fields.filter((f) => f !== main && rand() < 0.3)];
    const isVideo = workFields.includes('video') && rand() < 0.6;
    works.push({
      id,
      title: `${pick(titleA)} ${pick(titleB)}`,
      students,
      subject: subject.slug,
      fields: workFields,
      summary: pick(summaries[main]),
      description:
        '이 작업은 시안 확인을 위한 가짜 설명입니다. 실제 자료가 들어오면 학생이 제출한 작품 설명으로 바뀝니다. 두세 문장 정도의 길이를 가정해 화면 배치를 확인합니다.',
      thumb: 'thumb.png',
      images: ['detail.png'],
      youtube: isVideo ? 'PLACEHOLDER' : '',
      award: '',
    });
  }
}
// 과목마다 우수상 한 작품
for (const subject of subjects) {
  const list = works.filter((w) => w.subject === subject.slug);
  pick(list).award = '우수상';
}

// ---- 파일 쓰기 ----
const assetDir = path.join(root, 'src/assets/works');
await rm(assetDir, { recursive: true, force: true });
for (const work of works) {
  const dir = path.join(assetDir, work.id);
  await mkdir(dir, { recursive: true });
  const pal = pick(palettes);
  await sharp(Buffer.from(thumbSvg(work, pal))).png({ palette: true }).toFile(path.join(dir, 'thumb.png'));
  await sharp(Buffer.from(detailSvg(work, pal))).png({ palette: true }).toFile(path.join(dir, 'detail.png'));
}
await writeFile(path.join(root, 'src/data/works.json'), JSON.stringify(works, null, 2) + '\n');
await sharp(Buffer.from(ogSvg())).png().toFile(path.join(root, 'public/og-default.png'));

console.log(`작품 ${works.length}개, 과목 ${subjects.length}개 생성`);
