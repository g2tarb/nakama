'use client';

import { useState } from 'react';
import { Lock, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { AddNoteCoachDialog } from './add-note-coach-dialog';
import type { NoteCoach } from '@/types';

export function NotesSection({
  sportifId,
  notes,
}: {
  sportifId: string;
  notes: NoteCoach[];
}) {
  const [open, setOpen] = useState(false);

  const sorted = [...notes].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="nk-h2 text-text-primary">Notes coach</h2>
          <p className="text-text-tertiary mt-1 text-xs">
            {notes.length} note{notes.length > 1 ? 's' : ''} privée
            {notes.length > 1 ? 's' : ''} — invisible{notes.length > 1 ? 's' : ''} du
            sportif
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-accent-gold text-background hover:bg-accent-gold-hover inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
        >
          <Plus size={14} />
          Nouvelle note
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-card border-border/40 rounded-xl border p-6 text-center">
          <p className="text-text-tertiary text-sm">Aucune note pour l&apos;instant.</p>
        </div>
      ) : (
        <motion.ol
          className="space-y-3"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.05 } },
          }}
        >
          {sorted.map((note) => {
            const dateLabel = (() => {
              try {
                return format(parseISO(note.date), "d MMMM yyyy 'à' HH'h'mm", {
                  locale: fr,
                });
              } catch {
                return note.date;
              }
            })();
            return (
              <motion.li
                key={note.id}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                }}
                className="bg-card border-border/40 rounded-xl border p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-text-tertiary text-xs">{dateLabel}</span>
                  {note.prive && (
                    <span className="bg-warning/10 text-warning inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold">
                      <Lock size={10} />
                      Privé
                    </span>
                  )}
                </div>
                <p className="text-text-primary text-sm leading-relaxed">
                  {note.contenu}
                </p>
              </motion.li>
            );
          })}
        </motion.ol>
      )}

      <AddNoteCoachDialog open={open} onOpenChange={setOpen} sportifId={sportifId} />
    </section>
  );
}
