"use client";

import React from "react";
import { MEMBERS, MemberId } from "@/lib/constants";
import { CatAvatar, LogoCatIcon } from "./CatIcons";

interface MemberSelectorProps {
  currentMember: MemberId | null;
  onSelect: (memberId: MemberId) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export function MemberSelector({
  currentMember,
  onSelect,
  onClose,
  isModal = false,
}: MemberSelectorProps) {
  const content = (
    <div className="w-full rounded-3xl border border-[#E6DDD1] bg-white p-6 shadow-xs">
      <div className="flex flex-col items-center text-center">
        {!isModal && (
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2]">
            <LogoCatIcon size={32} />
          </div>
        )}
        <h2 className="text-xl font-semibold tracking-tight text-[#2D2622]">
          ¿Quién eres?
        </h2>
        <p className="mt-1 text-sm text-[#6E635B]">
          Elige tu perfil para registrar tareas y compras
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {MEMBERS.map((member) => {
          const isSelected = currentMember === member.id;
          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelect(member.id)}
              style={{
                backgroundColor: isSelected ? member.softBg : "#FFFFFF",
                borderColor: isSelected ? member.color : "#E6DDD1",
              }}
              className="flex min-h-16 w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-colors active:scale-[0.99]"
            >
              <CatAvatar
                variant={member.catVariant}
                color={member.color}
                size={44}
              />
              <div className="flex-1">
                <div className="text-base font-semibold text-[#2D2622]">
                  {member.name}
                </div>
                <div className="text-xs text-[#6E635B]">
                  {isSelected ? "Perfil activo" : "Tocar para elegir"}
                </div>
              </div>
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: member.color }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {isModal && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-12 w-full rounded-2xl border border-[#E6DDD1] bg-[#FAF7F2] px-4 text-sm font-medium text-[#5A4F47]"
        >
          Cancelar
        </button>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-5"
        role="dialog"
        aria-modal="true"
        aria-label="Cambiar de persona"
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
