import type { ImageMetadata } from 'astro';
import siteData from '../data/site.json';
import subjectsData from '../data/subjects.json';
import fieldsData from '../data/fields.json';
import worksData from '../data/works.json';

export type Subject = (typeof subjectsData)[number] & { index: number };
export type Field = (typeof fieldsData)[number];
export type Work = (typeof worksData)[number] & {
  grade: number;
  subjectData: Subject;
  thumbImage: ImageMetadata;
  detailImages: ImageMetadata[];
};

export const site = siteData;
export const subjects: Subject[] = subjectsData.map((s, index) => ({ ...s, index }));
export const fields: Field[] = fieldsData;
export const grades = [1, 2, 3];

const subjectBySlug = new Map(subjects.map((s) => [s.slug, s]));
const fieldBySlug = new Map(fields.map((f) => [f.slug, f]));

// 작품 이미지는 src/assets/works/<작품 id>/ 아래에 둔다. 빌드 때 WebP로 변환된다.
const images = import.meta.glob<{ default: ImageMetadata }>('../assets/works/*/*.{jpg,jpeg,png,webp}', { eager: true });

function image(id: string, file: string): ImageMetadata {
  const found = images[`../assets/works/${id}/${file}`];
  if (!found) throw new Error(`작품 ${id}의 이미지 ${file}를 찾을 수 없습니다. src/assets/works/${id}/ 를 확인하세요.`);
  return found.default;
}

export const works: Work[] = worksData
  .map((w) => {
    const subjectData = subjectBySlug.get(w.subject);
    if (!subjectData) throw new Error(`작품 ${w.id}의 과목 ${w.subject}가 subjects.json에 없습니다.`);
    for (const f of w.fields) if (!fieldBySlug.has(f)) throw new Error(`작품 ${w.id}의 분야 ${f}가 fields.json에 없습니다.`);
    return {
      ...w,
      grade: subjectData.grade,
      subjectData,
      thumbImage: image(w.id, w.thumb),
      detailImages: w.images.map((file) => image(w.id, file)),
    };
  })
  // 학년 → 과목 순서(subjects.json) → 작품 번호
  .sort((a, b) => a.grade - b.grade || a.subjectData.index - b.subjectData.index || a.id.localeCompare(b.id));

export const fieldName = (slug: string) => fieldBySlug.get(slug)?.name ?? slug;
export const worksOf = (subjectSlug: string) => works.filter((w) => w.subject === subjectSlug);
export const subjectsOf = (grade: number) => subjects.filter((s) => s.grade === grade);
export const studentLine = (w: Pick<Work, 'students'>) => w.students.join(', ');
