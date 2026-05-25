'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { addInfoSanteAction } from '@/lib/actions/fiche-athlete';
import { useToast } from '@/components/common/toast';

const schema = z.object({
  niveau: z.enum(['rouge', 'jaune', 'vert']),
  titre: z.string().trim().min(2, 'Min 2 caractères').max(120, 'Max 120 caractères'),
  description: z
    .string()
    .trim()
    .min(2, 'Min 2 caractères')
    .max(800, 'Max 800 caractères'),
});

type FormValues = z.infer<typeof schema>;

const NIVEAU_OPTIONS: Array<{
  value: FormValues['niveau'];
  label: string;
  color: string;
}> = [
  {
    value: 'rouge',
    label: 'Contre-indication',
    color:
      'border-danger/40 data-[active=true]:bg-danger/15 data-[active=true]:text-danger',
  },
  {
    value: 'jaune',
    label: 'Surveillance',
    color:
      'border-warning/40 data-[active=true]:bg-warning/15 data-[active=true]:text-warning',
  },
  {
    value: 'vert',
    label: 'Info neutre',
    color:
      'border-success/40 data-[active=true]:bg-success/15 data-[active=true]:text-success',
  },
];

export function AddInfoSanteDialog({
  open,
  onOpenChange,
  sportifId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sportifId: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { niveau: 'jaune', titre: '', description: '' },
  });

  const niveau = form.watch('niveau');

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await addInfoSanteAction({ sportifId, ...values });
      if (result.ok) {
        toast('Info santé ajoutée', 'success');
        form.reset();
        onOpenChange(false);
        router.refresh();
      } else {
        toast(result.error, 'error');
      }
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ajouter une info santé</DialogTitle>
          <DialogDescription>
            Visible par tous les pros liés à ce sportif.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label className="mb-2 block">Niveau d&apos;alerte</Label>
            <div className="grid grid-cols-3 gap-2">
              {NIVEAU_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  data-active={niveau === opt.value}
                  onClick={() => form.setValue('niveau', opt.value)}
                  className={cn(
                    'text-text-secondary rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                    opt.color,
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="titre" className="mb-2 block">
              Titre
            </Label>
            <Input
              id="titre"
              placeholder="Ex. Asthme léger"
              {...form.register('titre')}
              aria-invalid={Boolean(form.formState.errors.titre)}
            />
            {form.formState.errors.titre && (
              <p className="text-danger mt-1 text-xs">
                {form.formState.errors.titre.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="description" className="mb-2 block">
              Détails et précautions
            </Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Ex. Prévoir pauses respiration en cardio. Ventoline à portée."
              {...form.register('description')}
              aria-invalid={Boolean(form.formState.errors.description)}
            />
            {form.formState.errors.description && (
              <p className="text-danger mt-1 text-xs">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Enregistrement…' : 'Ajouter'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
