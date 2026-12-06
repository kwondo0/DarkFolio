"use client";

import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="nav-shell container" aria-label="주요 메뉴">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <span className="brand-mark">D</span>
          <span>darkfolio<span className="brand-period">.</span></span>
        </Link>
        <button
          aria-expanded={open}
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          type="button"
        >
          <span />
          <span />
        </button>
        <div className={`nav-links ${open ? "nav-links-open" : ""}`}>
          <Link href="/#about" onClick={() => setOpen(false)}>소개</Link>
          <Link href="/#projects" onClick={() => setOpen(false)}>프로젝트</Link>
          <Link href="/#game" onClick={() => setOpen(false)}>미니게임</Link>
          <Link href="/#contact" onClick={() => setOpen(false)}>연락처</Link>
          <Link className="nav-admin" href="/admin" onClick={() => setOpen(false)}>관리자 ↗</Link>
        </div>
      </nav>
    </header>
  );
}
