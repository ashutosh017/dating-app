"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, MessageCircle, User, Flame, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavbarProps {
  onOpenAuth?: () => void;
  unreadCount?: number;
}

export function Navbar({ onOpenAuth, unreadCount = 0 }: NavbarProps) {
  const pathname = usePathname();
  const { user, profile, logout, signInWithGoogle } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navItems = [
    { label: "Discover", href: "/", icon: Compass },
    { label: "Messages", href: "/matches", icon: MessageCircle, badge: unreadCount },
    { label: "Profile", href: "/profile", icon: User },
  ];

  return (
    <>
      {/* Desktop Header */}
      <header className="sticky top-0 z-40 bg-surface/85 backdrop-blur-xl border-b border-border/80 transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group select-none">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#FF385C] to-[#E11D48] flex items-center justify-center shadow-sm group-hover:shadow-glow transition-all duration-300 group-hover:scale-105">
              <Flame className="w-5 h-5 text-white fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-text font-display flex items-center gap-1">
                titanic<span className="text-accent text-2xl leading-none">.</span>
              </span>
            </div>
          </Link>

          {/* Desktop Center Navigation Island */}
          <nav className="hidden sm:flex items-center gap-1 bg-surface-muted/60 p-1.5 rounded-full border border-border/60 backdrop-blur-md">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-5 py-2 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-2 select-none ${
                    isActive
                      ? "bg-white text-text shadow-sm border border-border/50"
                      : "text-text-secondary hover:text-text hover:bg-white/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-accent stroke-[2.5]" : "stroke-[2]"}`} />
                  <span>{item.label}</span>
                  {Boolean(item.badge && item.badge > 0) && (
                    <span className="w-4 h-4 bg-accent text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Auth State & Quick Action */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full bg-surface-hover/80 border border-border hover:bg-white hover:shadow-xs transition-all focus:outline-none"
                  aria-label="User profile menu"
                >
                  <div className="w-7 h-7 rounded-full bg-accent-soft ring-2 ring-accent/20 flex items-center justify-center text-xs font-black text-accent overflow-hidden">
                    {profile?.photos?.[0] ? (
                      <img
                        src={profile.photos[0]}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      profile?.name?.charAt(0) || "U"
                    )}
                  </div>
                  <span className="text-xs font-bold text-text hidden md:inline">
                    {profile?.name || user.displayName || "Profile"}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-text-tertiary transition-transform duration-200 ${
                      isProfileMenuOpen ? "rotate-180 text-text" : ""
                    }`}
                  />
                </button>

                {/* Profile Popover / Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-border shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2.5 border-b border-border/80">
                      <p className="text-xs font-bold text-text truncate">
                        {profile?.name || user.displayName || "My Profile"}
                      </p>
                      <p className="text-[11px] text-text-secondary truncate mt-0.5">
                        {user.email || user.phoneNumber || "Signed in"}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/profile"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-text hover:bg-surface-hover transition-colors"
                      >
                        <User className="w-4 h-4 text-text-secondary" />
                        <span>View Profile</span>
                      </Link>
                    </div>

                    <div className="border-t border-border/80 pt-1 mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-danger hover:bg-danger-soft transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4 stroke-[2.5]" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  if (onOpenAuth) {
                    onOpenAuth();
                  } else {
                    void signInWithGoogle();
                  }
                }}
                className="btn btn-primary px-5 py-2 text-xs font-bold shadow-sm"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Dock (Solid Opaque Background, not transparent) */}
      <nav className="sm:hidden fixed bottom-4 left-4 right-4 z-50 bg-white px-4 py-2.5 rounded-full border border-border shadow-xl flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-full transition-all ${
                isActive
                  ? "bg-accent-soft text-accent font-bold"
                  : "text-text-secondary hover:text-text"
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? "text-accent stroke-[2.5]" : "stroke-[2]"}`} />
                {Boolean(item.badge && item.badge > 0) && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-accent rounded-full ring-2 ring-white" />
                )}
              </div>
              {isActive && (
                <span className="text-xs font-bold tracking-tight">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
