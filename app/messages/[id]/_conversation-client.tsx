'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Send } from 'lucide-react';
import { format, isSameDay, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { cn } from '@/lib/utils';
import { sendMessageAction } from '@/lib/actions/messages';
import { useHaptic } from '@/hooks/use-haptic';
import { useToast } from '@/components/common/toast';

export type ConversationPartner = {
  id: string;
  prenom: string;
  nom: string;
  photoUrl: string | null;
};

type UiMessage = {
  id: string;
  contenu: string;
  authorId: string;
  createdAtISO: string;
};

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export function ConversationClient({
  conversationId,
  currentUserId,
  role,
  partner,
  initialMessages,
}: {
  conversationId: string;
  currentUserId: string;
  role: 'sportif' | 'pro' | null;
  partner: ConversationPartner | null;
  initialMessages: UiMessage[];
}) {
  const router = useRouter();
  const haptic = useHaptic();
  const toast = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<UiMessage[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    haptic('tap');

    const tempId = `tmp-${Date.now()}`;
    const optimistic: UiMessage = {
      id: tempId,
      contenu: trimmed,
      authorId: currentUserId,
      createdAtISO: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInputValue('');
    setError(null);

    startTransition(async () => {
      const r = await sendMessageAction({ conversationId, contenu: trimmed });
      if (!r.ok) {
        haptic('error');
        setError(r.error);
        toast(r.error, 'error');
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        return;
      }
      // Remplace l'ID temporaire par l'ID réel
      if (r.data?.messageId) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? { ...m, id: r.data!.messageId } : m)),
        );
      }
    });
  }

  const backHref = role === 'pro' ? '/messages' : '/messages';

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-border/60 bg-background/85 flex items-center gap-3 border-b px-4 py-3 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.push(backHref)}
          aria-label="Retour"
          className="text-text-secondary hover:text-text-primary hover:bg-card -ml-1 flex h-9 w-9 items-center justify-center rounded-full transition-colors active:translate-y-px"
        >
          <ArrowLeft size={18} />
        </button>
        {partner && (
          <div className="relative h-9 w-9 overflow-hidden rounded-full">
            <Image
              src={partner.photoUrl ?? FALLBACK_PHOTO}
              alt={partner.prenom}
              fill
              sizes="36px"
              className="object-cover"
            />
            <span
              aria-hidden="true"
              className="bg-success ring-background absolute right-0 bottom-0 h-2 w-2 rounded-full ring-2"
            />
          </div>
        )}
        <div className="min-w-0">
          <div className="text-text-primary truncate text-[14.5px] font-semibold">
            {partner ? `${partner.prenom} ${partner.nom}` : 'Inconnu'}
          </div>
          <div className="text-text-tertiary text-[11px]">En ligne</div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5">
        {messages.length === 0 ? (
          <p className="text-text-tertiary py-10 text-center text-sm">
            Démarre la conversation.
          </p>
        ) : (
          messages.map((msg, i) => {
            const isMine = msg.authorId === currentUserId;
            const prev = messages[i - 1];
            const date = parseISO(msg.createdAtISO);
            const showDateSeparator =
              !prev || !isSameDay(parseISO(prev.createdAtISO), date);
            const isClusterStart = !prev || prev.authorId !== msg.authorId;
            return (
              <div key={msg.id}>
                {showDateSeparator && (
                  <div className="my-4 flex items-center gap-3">
                    <div className="bg-border/60 h-px flex-1" />
                    <span className="text-text-tertiary text-[11px] font-medium tracking-[0.06em] uppercase">
                      {format(date, 'd MMMM', { locale: fr })}
                    </span>
                    <div className="bg-border/60 h-px flex-1" />
                  </div>
                )}
                <div
                  className={cn(
                    'flex',
                    isMine ? 'justify-end' : 'justify-start',
                    isClusterStart ? 'mt-3' : 'mt-1',
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[78%] px-4 py-2.5 text-[14px] leading-snug',
                      isMine
                        ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-md'
                        : 'bg-card text-text-primary rounded-2xl rounded-bl-md',
                    )}
                  >
                    <p>{msg.contenu}</p>
                    <p
                      className={cn(
                        'mt-1 text-right text-[10px] tabular-nums',
                        isMine ? 'text-primary-foreground/70' : 'text-text-tertiary',
                      )}
                    >
                      {format(date, 'HH:mm', { locale: fr })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="bg-danger/10 border-danger/30 text-danger mx-4 mb-2 rounded-md border px-3 py-2 text-xs"
        >
          {error}
        </p>
      )}

      <form
        onSubmit={handleSend}
        className="border-border/60 bg-background/90 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Écris un message…"
            className="border-border/60 bg-card focus:border-accent-muted focus:ring-accent-gold/15 text-text-primary placeholder:text-text-tertiary h-11 flex-1 rounded-full border px-4 text-[14px] focus:ring-3 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isPending || !inputValue.trim()}
            className="bg-primary text-primary-foreground hover:bg-accent-gold-hover flex h-11 w-11 items-center justify-center rounded-full transition-all hover:-translate-y-px active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
            aria-label="Envoyer"
          >
            <Send size={17} />
          </button>
        </div>
      </form>
    </div>
  );
}
