import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "관리자 로그인" };

export default function LoginPage() {
  return (
    <section className="login-page container">
      <div className="login-card">
        <Link className="back-link" href="/">← 홈으로</Link>
        <span className="login-mark">D</span>
        <span className="eyebrow">DARKFOLIO / PRIVATE ACCESS</span>
        <h1>다시 오셨네요<span className="accent">.</span></h1>
        <p>관리자 비밀번호를 입력해 주세요.</p>
        <LoginForm />
        <span className="login-note">허가된 관리자만 접근할 수 있습니다.</span>
      </div>
    </section>
  );
}
