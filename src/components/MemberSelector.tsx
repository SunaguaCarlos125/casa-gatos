"use client";

import React from "react";
import {
  MEMBERS,
  MemberId,
  ThemeMode,
  getMemberPalette,
} from "@/lib/constants";
import { CatAvatar, LogoCatIcon } from "./CatIcons";

interface MemberSelectorProps {
  currentMember: MemberId | null;
  theme: ThemeMode;
  onSelect: (memberId: MemberId) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export function MemberSelector({
  currentMember,
  theme,
  onSelect,
  onChangeTheme,
  onClose,
  isModal = false,
}: MemberSelectorProps) {
  const content = (
    <div className="w-full rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-xs">
      <div className="flex flex-col items-center text-center">
        {!isModal && (
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)]">
            <LogoCatIcon size={38} />
          </div>
        )}
        <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
          ¿Quién eres?
        </h2>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Elige tu perfil para registrar tareas y compras
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {MEMBERS.map((member) => {
          const isSelected = currentMember === member.id;
          const palette = getMemberPalette(member, theme);
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelect(member.id)}
              style={{
                backgroundColor: isSelected ? palette.softBg : "var(--surface)",
                borderColor: isSelected ? palette.color : "var(--border-warm)",
              }}
              className="flex min-h-16 w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-colors active:scale-[0.99]"
            >
              <CatAvatar
                variant={member.catVariant}
                color={palette.color}
                size={44}
              />
              <div className="flex-1">
                <div className="text-base font-semibold text-[var(--ink)]">
                  {member.name}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">
                  {isSelected ? "Perfil activo" : "Tocar para elegir"}
                </div>
              </div>
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: palette.color }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Selector de tema claro / oscuro */}
      <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
        <p className="mb-2 text-xs font-medium text-[var(--ink-muted)]">
          Apariencia
        </p>
        <div
          role="radiogroup"
          aria-label="Seleccionar tema"
          className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-soft)] p-1"
        >
          <button
            type="button"
            role="radio"
            aria-checked={theme === "light"}
            onClick={() => onChangeTheme("light")}
            className={`min-h-12 rounded-xl px-3 text-sm font-medium transition-colors ${
              theme === "light"
                ? "bg-[var(--surface)] text-[var(--ink)] shadow-2xs"
                : "text-[var(--ink-muted)]"
            }`}
          >
            Claro
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={theme === "dark"}
            onClick={() => onChangeTheme("dark")}
            className={`min-h-12 rounded-xl px-3 text-sm font-medium transition-colors ${
              theme === "dark"
                ? "bg-[var(--surface)] text-[var(--ink)] shadow-2xs"
                : "text-[var(--ink-muted)]"
            }`}
          >
            Oscuro
          </button>
        </div>
      </div>

      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-12 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--bg-cream)] px-4 text-sm font-medium text-[var(--ink-muted)]"
        >
          Cerrar
        </button>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5"
        role="dialog"
        aria-modal="true"
        aria-label="Cambiar de persona y tema"
      >
        <div className="w-full max-w-sm">{content}</div>
      </div>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-8">
      {content}
    </main>
  );
}
