'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Activity, FileText, Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SanteSection } from '@/components/pro/fiche-athlete/sante-section';
import { ProgressionSection } from '@/components/pro/fiche-athlete/progression-section';
import { NotesSection } from '@/components/pro/fiche-athlete/notes-section';
import {
  HistoriqueSection,
  type HistoriqueSeance,
} from '@/components/pro/fiche-athlete/historique-section';
import type { HealthNote, NoteCoach, ProgressionPoint } from '@/types';

type TabValue = 'sante' | 'progression' | 'notes' | 'historique';

const TABS: Array<{ value: TabValue; label: string; icon: typeof Heart }> = [
  { value: 'sante', label: 'Santé', icon: Heart },
  { value: 'progression', label: 'Progression', icon: Activity },
  { value: 'notes', label: 'Notes', icon: FileText },
  { value: 'historique', label: 'Historique', icon: Sparkles },
];

export function FicheAthleteClient({
  sportifId,
  infosSante,
  notes,
  progressions,
  historique,
}: {
  sportifId: string;
  infosSante: HealthNote[];
  notes: NoteCoach[];
  progressions: ProgressionPoint[];
  historique: HistoriqueSeance[];
}) {
  const [tab, setTab] = useState<TabValue>('sante');

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => setTab((v as TabValue) ?? 'sante')}
      className="gap-6"
    >
      <TabsList
        variant="line"
        className="border-border/40 w-full justify-start gap-4 border-b pb-0"
      >
        {TABS.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} value={value} className="gap-2 pb-3">
            <Icon size={14} />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      <div className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <TabsContent value="sante" keepMounted>
              <SanteSection sportifId={sportifId} notes={infosSante} />
            </TabsContent>
            <TabsContent value="progression" keepMounted>
              <ProgressionSection points={progressions} />
            </TabsContent>
            <TabsContent value="notes" keepMounted>
              <NotesSection sportifId={sportifId} notes={notes} />
            </TabsContent>
            <TabsContent value="historique" keepMounted>
              <HistoriqueSection seances={historique} />
            </TabsContent>
          </motion.div>
        </AnimatePresence>
      </div>
    </Tabs>
  );
}
