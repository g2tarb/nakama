'use client';

import { useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import { Camera, Loader2, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  requestPhotoUploadUrlAction,
  setProfilePhotoAction,
} from '@/lib/actions/profile-photo';
import { useHaptic } from '@/hooks/use-haptic';
import { useToast } from '@/components/common/toast';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

/**
 * PhotoUpload — bouton + preview pour uploader une photo de profil sur R2.
 *
 * Flow :
 *   1. User sélectionne un fichier (file picker ou camera mobile via `capture`)
 *   2. requestPhotoUploadUrlAction → URL signée R2
 *   3. fetch PUT direct vers R2 (pas de passage par notre serveur)
 *   4. setProfilePhotoAction → update DB photo_url
 *   5. revalidatePath rafraîchit l'UI
 */
export function PhotoUpload({
  currentPhotoUrl,
  size = 96,
  className,
}: {
  currentPhotoUrl: string | null;
  size?: number;
  className?: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentPhotoUrl);
  const [isPending, startTransition] = useTransition();
  const haptic = useHaptic();
  const toast = useToast();

  const handleFileSelect = async (file: File) => {
    haptic('tap');
    // Preview local instantané
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    startTransition(async () => {
      const sign = await requestPhotoUploadUrlAction({
        contentType: file.type,
        contentLength: file.size,
      });
      if (!sign.ok) {
        haptic('error');
        toast(sign.error, 'error');
        setPreviewUrl(currentPhotoUrl);
        return;
      }

      // Upload direct vers R2
      const putRes = await fetch(sign.data!.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      }).catch(() => null);

      if (!putRes || !putRes.ok) {
        haptic('error');
        toast('Échec de l’upload vers le storage', 'error');
        setPreviewUrl(currentPhotoUrl);
        return;
      }

      // Update DB
      const save = await setProfilePhotoAction({ publicUrl: sign.data!.publicUrl });
      if (!save.ok) {
        haptic('error');
        toast(save.error, 'error');
        setPreviewUrl(currentPhotoUrl);
        return;
      }

      haptic('success');
      toast('Photo mise à jour !', 'success');
      setPreviewUrl(sign.data!.publicUrl);
    });
  };

  return (
    <div
      className={cn('relative inline-block', className)}
      style={{ width: size, height: size }}
    >
      <div
        className="border-border/60 relative overflow-hidden rounded-full border-2"
        style={{ width: size, height: size }}
      >
        <Image
          src={previewUrl ?? FALLBACK_PHOTO}
          alt="Photo de profil"
          fill
          sizes={`${size}px`}
          className={cn('object-cover transition-opacity', isPending && 'opacity-50')}
        />
        {isPending && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <Loader2 size={20} className="text-accent-gold animate-spin" />
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelect(file);
          e.target.value = ''; // permet de re-sélectionner le même fichier
        }}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isPending}
        aria-label="Changer la photo"
        className="bg-primary text-primary-foreground hover:bg-accent-gold-hover absolute right-0 bottom-0 flex h-9 w-9 items-center justify-center rounded-full shadow-lg transition-all hover:-translate-y-px active:translate-y-px disabled:opacity-50"
      >
        <Camera size={16} />
      </button>

      {previewUrl && previewUrl !== currentPhotoUrl && !isPending && (
        <button
          type="button"
          onClick={() => setPreviewUrl(currentPhotoUrl)}
          aria-label="Annuler"
          className="bg-danger/90 absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full text-white shadow-lg"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}
