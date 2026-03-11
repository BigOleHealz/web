"use client";

import { useState } from "react";
import { X, Search, Check, Send } from "lucide-react";
import type { MockEvent } from "@/lib/mock-events";

const MOCK_CONTACTS = [
  { name: "Alex Rivera", phone: "+15124441234" },
  { name: "Jordan Lee", phone: "+15124445678" },
  { name: "Sam Patel", phone: "+15124449012" },
  { name: "Chris Morgan", phone: "+15124443456" },
  { name: "Taylor Brooks", phone: "+15124447890" },
  { name: "Morgan Chen", phone: "+15124442345" },
];

interface InviteModalProps {
  event: MockEvent | null;
  onClose: () => void;
}

export default function InviteModal({ event, onClose }: InviteModalProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!event) return null;

  const filtered = MOCK_CONTACTS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.phone.includes(query)
  );

  const toggle = (phone: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(phone) ? next.delete(phone) : next.add(phone);
      return next;
    });
  };

  const handleSend = async () => {
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
    setTimeout(onClose, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-sm bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div>
            <h3 className="text-white font-semibold text-sm">Invite friends</h3>
            <p className="text-zinc-500 text-xs mt-0.5 line-clamp-1">{event.title}</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-white/10">
          <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
            <Search size={14} className="text-zinc-500 shrink-0" />
            <input
              type="text"
              placeholder="Search contacts…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-white text-sm placeholder:text-zinc-600 outline-none"
            />
          </div>
        </div>

        {/* Contacts list */}
        <div className="max-h-56 overflow-y-auto overscroll-contain">
          {filtered.length === 0 ? (
            <p className="text-zinc-600 text-sm text-center py-6">No contacts found</p>
          ) : (
            filtered.map((contact) => {
              const isSelected = selected.has(contact.phone);
              return (
                <button
                  key={contact.phone}
                  onClick={() => toggle(contact.phone)}
                  className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                    isSelected ? "bg-white/8" : "hover:bg-white/5"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {contact.name[0]}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-white text-sm font-medium">{contact.name}</p>
                    <p className="text-zinc-500 text-xs">{contact.phone}</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-white text-black"
                        : "border border-white/20"
                    }`}
                  >
                    {isSelected && <Check size={11} strokeWidth={3} />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/10">
          {sent ? (
            <div className="flex items-center justify-center gap-2 text-green-400 py-2">
              <Check size={16} />
              <span className="text-sm font-medium">Invites sent!</span>
            </div>
          ) : (
            <button
              onClick={handleSend}
              disabled={selected.size === 0 || sending}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                selected.size > 0
                  ? "bg-white text-black hover:bg-zinc-100"
                  : "bg-white/10 text-white/30 cursor-not-allowed"
              }`}
            >
              {sending ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-black/30 border-t-black animate-spin" />
                  Sending…
                </span>
              ) : (
                <>
                  <Send size={14} />
                  Send Invite{selected.size > 1 ? `s (${selected.size})` : selected.size === 1 ? " (1)" : ""}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
