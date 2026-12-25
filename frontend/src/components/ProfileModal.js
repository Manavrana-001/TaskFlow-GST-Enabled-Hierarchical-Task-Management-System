"use client";

import Link from "next/link";
import { useRef } from "react";

const icons = {
  user: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  company: "M3 21h18M5 21V5a2 2 0 0 1 2-2h6v18M13 9h4a2 2 0 0 1 2 2v10M9 8h.01M9 12h.01M9 16h.01",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  arrow: "M9 18l6-6-6-6",
};

function Icon({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      <path d={icons[name]} />
    </svg>
  );
}

const menuLinks = [
  { href: "/profile", label: "View Profile", icon: "user" },
  { href: "/company", label: "View Company Details", icon: "company" },
];

export default function ProfileModal({ user, onLogout }) {
  const dialogRef = useRef(null);
  const initial = (user.name || user.role || "?").charAt(0).toUpperCase();

  function closeModal() {
    dialogRef.current.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current.showModal()}
        aria-label="Open profile menu"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white hover:bg-indigo-700"
      >
        {initial}
      </button>

      <dialog
        ref={dialogRef}
        onClick={(e) => e.target === dialogRef.current && closeModal()}
        aria-label="Profile"
        className="mb-auto ml-auto mr-4 mt-16 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/20"
      >
        <div className="p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-lg font-semibold text-white">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">{user.name || "Name not available"}</p>
              <p className="break-all text-sm text-slate-500">{user.email || "Email not available"}</p>
            </div>
          </div>
          <span className="mt-3 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            {user.role}
          </span>
        </div>

        <div className="border-t border-slate-200 p-2">
          {menuLinks.map((link) => (
            <Link key={link.href} href={link.href} onClick={closeModal} className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-slate-100">
              <Icon name={link.icon} />
              <span className="flex-1">{link.label}</span>
              <Icon name="arrow" />
            </Link>
          ))}
        </div>

        <div className="border-t border-slate-200 p-2">
          <button
            type="button"
            onClick={() => {
              closeModal();
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-red-600 hover:bg-red-50"
          >
            <Icon name="logout" />
            Logout
          </button>
        </div>
      </dialog>
    </>
  );
}