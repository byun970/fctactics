import { useEffect } from "react";

const DEFAULT_TITLE = "FC TACTICS · FC온라인 전적 검색";

// SPA 는 페이지가 바뀌어도 index.html 의 <title> 이 그대로라서,
// 결과 페이지마다 "닉네임 전적" 제목을 붙여 검색 결과·브라우저 탭에서 구분되게 한다.
// 페이지를 떠나면 기본 제목으로 되돌린다.
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · FC TACTICS` : DEFAULT_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}
