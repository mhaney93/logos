"use client";

import { useEffect, useState, useTransition } from "react";
import { updateClauseDetails } from "@/lib/actions/clauses";
import { getActionPassword, unwrapActionResult } from "@/lib/clientPassword";

export function ClauseSupportSidebar({
  id,
  text,
  support,
  category,
  hidden = false,
  splitBelow = false,
  onClose,
  onShowArgument,
}: {
  id: string;
  text: string;
  support: string | null;
  category: string | null;
  hidden?: boolean;
  splitBelow?: boolean;
  onClose: () => void;
  onShowArgument?: () => void;
}) {
  const [value, setValue] = useState(support ?? "");
  // Notes show as plain text until Edit: dictionary extensions ignore words inside editable fields.
  const [editing, setEditing] = useState(false);
  const [savedSupport, setSavedSupport] = useState(support);
  if (support !== savedSupport) {
    setSavedSupport(support);
    if (value === (savedSupport ?? "")) setValue(support ?? "");
  }
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (hidden) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hidden, onClose]);

  function save() {
    const password = getActionPassword();
    if (password === null) return;
    startTransition(async () => {
      const result = await updateClauseDetails(id, value, category ?? "", password);
      const updated = unwrapActionResult(result);
      if (updated === null) return;
      setValue(updated.support ?? "");
      setEditing(false);
    });
  }

  return (
    <div hidden={hidden}>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/20 dark:bg-black/50"
      />
      <aside className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto border-l border-black/[.08] bg-background p-6 dark:border-white/[.145] ${splitBelow ? "max-md:top-1/2 max-md:h-1/2" : ""}`}>
        <div className="flex items-start justify-between gap-3">
          <p className="font-medium">{text}</p>
          <button
            onClick={onClose}
            className="shrink-0 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Close
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Category</p>
          <p className="text-sm">{category ?? "Uncategorized"}</p>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Notes
            </label>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                Edit
              </button>
            )}
          </div>
          {editing ? (
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Add supporting explanation, evidence, or reasoning..."
              autoFocus
              className="flex-1 min-h-40 resize-none rounded-lg border border-black/[.08] px-3 py-2 text-sm dark:border-white/[.145]"
            />
          ) : (
            <p className="whitespace-pre-wrap text-sm">
              {value || <span className="text-zinc-500">No notes yet.</span>}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={save}
            disabled={isPending || !editing}
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:opacity-40 dark:hover:bg-[#ccc]"
          >
            Save
          </button>
          {onShowArgument && (
            <button
              onClick={onShowArgument}
              className="rounded-full border border-black/[.08] px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-white/[.06]"
            >
              Show Argument
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
