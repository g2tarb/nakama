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
import { addNoteCoachAction } from '@/lib/actions/fiche-athlete';
import { useToast } from '@/components/common/toast';

const schema = z.object({
  contenu: z.string().trim().min(2, 'Min 2 caractères').max(2000, 'Max 2000 caractères'),
});

type FormValues = z.infer<typeof schema>;

export function AddNoteCoachDialog({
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
    defaultValues: { contenu: '' },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await addNoteCoachAction({ sportifId, ...values });
      if (result.ok) {
        toast('Note ajoutée', 'success');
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
          <DialogTitle>Nouvelle note coach</DialogTitle>
          <DialogDescription>Note privée — invisible du sportif.</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="contenu" className="mb-2 block">
              Contenu
            </Label>
            <Textarea
              id="contenu"
              rows={6}
              autoFocus
              placeholder="Ex. Très motivé aujourd'hui, a battu son record sur le squat. Attention au genou gauche sur les descentes profondes."
              {...form.register('contenu')}
              aria-invalid={Boolean(form.formState.errors.contenu)}
            />
            {form.formState.errors.contenu && (
              <p className="text-danger mt-1 text-xs">
                {form.formState.errors.contenu.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Enregistrement…' : 'Ajouter la note'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
