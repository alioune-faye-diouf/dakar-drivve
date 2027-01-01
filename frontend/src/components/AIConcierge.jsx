// AIConcierge.jsx — concierge de démonstration (sans dépendance d'animation externe)
import { useState } from 'react';
import { Sparkles, X, Send } from 'lucide-react';
import { sendChatMessage } from '../services/api';
import toast from 'react-hot-toast';

const AIConcierge = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'assistant',
      content:
        "Bonjour, je suis Junior, votre concierge DAKAR DRIVE. Comment puis-je vous aider aujourd'hui ?",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMessage = message;
    setChatHistory((prev) => [...prev, { role: 'user', content: userMessage }]);
    setMessage('');
    setIsLoading(true);

    try {
      const reply = await sendChatMessage(userMessage);
      setChatHistory((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      toast.error('Erreur de communication avec le concierge');
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', content: 'Désolé, je rencontre un problème technique. Veuillez réessayer.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Bouton flottant */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-bg-elevated text-accent shadow-lg transition-colors duration-200 hover:bg-accent hover:text-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        aria-label="Ouvrir le concierge"
      >
        <Sparkles size={20} aria-hidden="true" />
      </button>

      {/* Panneau de chat */}
      {isOpen && (
        <div
          className="dd-drawer-in fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-white/[0.08] bg-surface shadow-2xl md:w-96"
          role="dialog"
          aria-label="Concierge DAKAR DRIVE"
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] bg-bg/50 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/25 bg-accent/10">
                <Sparkles className="text-accent" size={17} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base text-ivory">Junior, votre concierge</h3>
                <p className="text-xs text-text-muted">Concierge de démonstration</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-white/5 hover:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label="Fermer le concierge"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-bg/30 p-5">
            {chatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 ${
                    msg.role === 'user'
                      ? 'rounded-tr-none bg-accent text-bg'
                      : 'rounded-tl-none border border-white/[0.07] bg-bg-elevated text-ivory'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-none border border-white/[0.07] bg-bg-elevated p-3">
                  <div className="flex space-x-1" aria-label="Réponse en cours">
                    <span className="h-2 w-2 rounded-full bg-text-muted" />
                    <span className="h-2 w-2 rounded-full bg-text-muted" />
                    <span className="h-2 w-2 rounded-full bg-text-muted" />
                  </div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="border-t border-white/[0.07] bg-bg/50 p-5">
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Posez votre question..."
                aria-label="Votre message"
                className="flex-1 rounded-full border border-white/10 bg-bg px-5 py-3 text-sm text-ivory placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-bg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                aria-label="Envoyer"
              >
                <Send size={17} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-center text-[11px] text-text-muted">
              Concierge IA de démonstration
            </p>
          </form>
        </div>
      )}
    </>
  );
};

export default AIConcierge;
