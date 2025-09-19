import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/store/auth";

export default function Layout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/dashboard" className="navbar-brand">Mil Asset</Link>
          <Link to="/dashboard" className="navbar-link">Dashboard</Link>
          <Link to="/equipment" className="navbar-link">Equipment</Link>
          <Link to="/purchases" className="navbar-link">Purchases</Link>
          <Link to="/transfers" className="navbar-link">Transfers</Link>
          <Link to="/assignments" className="navbar-link">Assignments</Link>

          <div className="navbar-right">
            <button
              onClick={() => { logout(); nav("/login"); }}
              className="btn small"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
