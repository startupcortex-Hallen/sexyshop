import { MessageCircle } from 'lucide-react';
import { WHATSAPP_DISCREET_MESSAGE } from '@/lib/orders';

interface WhatsAppButtonProps {
  whatsapp: string | null;
  message?: string;
}

export function WhatsAppButton({ whatsapp, message }: WhatsAppButtonProps) {
  const digits = (whatsapp ?? '').replace(/\D+/g, '');
  if (!digits) return null;

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message ?? 'Olá! Gostaria de atendimento pelo site.')}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a loja pelo WhatsApp"
      title="Fale com a gente pelo WhatsApp"
      className="group fixed bottom-[calc(6.5rem_+_env(safe-area-inset-bottom))] right-4 z-30 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] p-3.5 text-white shadow-lift transition hover:scale-105 hover:bg-[#1faa59] md:bottom-6 md:right-6"
      data-message={WHATSAPP_DISCREET_MESSAGE}
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
    </a>
  );
}
