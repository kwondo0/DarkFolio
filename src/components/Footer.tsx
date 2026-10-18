import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-content">
        <Link className="brand footer-brand" href="/">
          <span className="brand-mark">D</span>
          <span>darkfolio<span className="brand-period">.</span></span>
        </Link>
        <p>배움과 기록으로 만들어가는 개발 여정.</p>
        <span className="footer-credit">© {new Date().getFullYear()} DarkFolio</span>
      </div>
    </footer>
  );
}
