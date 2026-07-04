import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const clientLinks = [
  { to: "/services", label: "Services" },
  { to: "/reserver", label: "Réserver" },
  { to: "/mes-rendez-vous", label: "Mes rendez-vous" },
];

const adminLinks = [
  { to: "/admin", label: "Rendez-vous" },
  { to: "/admin/services", label: "Services" },
  { to: "/admin/coiffeurs", label: "Coiffeurs" },
  { to: "/admin/clients", label: "Clients" },
];

function linkClass({ isActive }) {
  return `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
    isActive ? "bg-brand-600 text-white" : "text-gray-700 hover:bg-brand-50 hover:text-brand-700"
  }`;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = user?.role === "admin" ? adminLinks : clientLinks;

  function handleLogout() {
    logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="text-lg font-semibold text-brand-700" onClick={() => setOpen(false)}>
          Salon Élégance
        </Link>

        <button
          className="rounded-md p-2 text-gray-600 sm:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Ouvrir le menu"
        >
          <span className="block h-0.5 w-6 bg-current mb-1.5" />
          <span className="block h-0.5 w-6 bg-current mb-1.5" />
          <span className="block h-0.5 w-6 bg-current" />
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          {user &&
            links.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === "/admin"}>
                {link.label}
              </NavLink>
            ))}

          {!user && (
            <>
              <NavLink to="/connexion" className={linkClass}>
                Connexion
              </NavLink>
              <NavLink to="/inscription" className={linkClass}>
                Inscription
              </NavLink>
            </>
          )}

          {user && (
            <div className="ml-4 flex items-center gap-3 border-l border-gray-200 pl-4">
              <span className="text-sm text-gray-500">{user.name}</span>
              <button
                onClick={handleLogout}
                className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-gray-200 bg-white px-4 py-3 sm:hidden">
          {user &&
            links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={linkClass}
                end={link.to === "/admin"}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}

          {!user && (
            <>
              <NavLink to="/connexion" className={linkClass} onClick={() => setOpen(false)}>
                Connexion
              </NavLink>
              <NavLink to="/inscription" className={linkClass} onClick={() => setOpen(false)}>
                Inscription
              </NavLink>
            </>
          )}

          {user && (
            <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="text-sm text-gray-500">{user.name}</span>
              <button
                onClick={handleLogout}
                className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                Déconnexion
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
