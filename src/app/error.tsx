"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Application rendering failed:", error);
  }, [error]);

  return (
    <section className="error-page container">
      <span className="eyebrow">SOMETHING WENT WRONG</span>
      <h1>페이지를 불러오지 못했습니다<span className="accent">.</span></h1>
      <p>연결 설정을 확인한 뒤 다시 시도해 주세요. 데이터베이스 연결에는 <code>MONGODB_URI</code> 설정이 필요합니다.</p>
      <button className="button button-primary" onClick={() => reset()} type="button">다시 시도 ↻</button>
    </section>
  );
}
