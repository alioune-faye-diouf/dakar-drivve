// Contact.jsx
import { useState } from 'react';
import { Mail, Send, MapPin, Phone } from 'lucide-react';
import { Button, Input, Textarea, Card, CardContent, Container, SectionHeading } from './ui';
import toast from 'react-hot-toast';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      toast('Message non envoyé : formulaire de démonstration.', { icon: 'ℹ️' });
      setFormData({ name: '', email: '', message: '' });
      setSubmitting(false);
    }, 400);
  };

  return (
    <section id="contact" className="py-24 bg-bg border-t border-border">
      <Container>
        <SectionHeading
          eyebrow="Contactez-nous"
          title="Une question ? Échangeons."
          description="Coordonnées de démonstration. Aucun message n'est réellement envoyé."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
          <Card className="lg:col-span-1">
            <CardContent className="space-y-6">
              <div>
                <MapPin className="text-accent mb-3" size={24} />
                <h3 className="text-base font-medium text-ivory mb-1">Agence (démo)</h3>
                <p className="text-ivory/60 text-sm">
                  Dakar, Sénégal — emplacement de démonstration.
                </p>
              </div>
              <div>
                <Phone className="text-accent mb-3" size={24} />
                <h3 className="text-base font-medium text-ivory mb-1">Téléphone (démo)</h3>
                <p className="text-ivory/60 text-sm">+221 00 000 00 00</p>
                <p className="text-ivory/40 text-xs mt-1">Aucun appel ni message WhatsApp n'est déclenché.</p>
              </div>
              <div>
                <Mail className="text-accent mb-3" size={24} />
                <h3 className="text-base font-medium text-ivory mb-1">Email (démo)</h3>
                <p className="text-ivory/60 text-sm">contact@dakardrive.example</p>
                <p className="text-ivory/40 text-xs mt-1">Adresse de démonstration, non opérationnelle.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  label="Nom complet"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Votre nom"
                />
                <Input
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  placeholder="vous@exemple.com"
                />
                <Textarea
                  label="Message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                  placeholder="Votre message..."
                  rows={5}
                />
                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  <Send size={16} />
                  {submitting ? 'Envoi...' : 'Envoyer le message'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </Container>
    </section>
  );
};

export default Contact;