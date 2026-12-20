// 저장소 하위 경로(GitHub Pages)와 루트 경로(카페24) 모두에서 동작하도록 모든 내부 링크는 이 함수를 거친다.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path = '') => `${base}/${path.replace(/^\//, '')}`;
