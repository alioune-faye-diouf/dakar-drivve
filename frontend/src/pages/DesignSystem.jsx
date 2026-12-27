import { Container, SectionHeading, Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Input, Badge, ScrollReveal } from '../components/ui';

const DesignSystem = () => {
  return (
    <div className="min-h-screen bg-bg text-text py-16">
      <Container>
        <SectionHeading
          eyebrow="Dakar Drive"
          title="Design System — Fondations"
          description="Primitives visuelles premium pour la plateforme de location automobile."
          align="center"
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="default">
            <CardHeader>
              <CardTitle>Carte standard</CardTitle>
              <CardDescription>Surface sombre avec bordure subtile.</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge tone="accent">Premium</Badge>
            </CardContent>
          </Card>
          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Carte élevée</CardTitle>
              <CardDescription>Avec ombre et surface rehaussée.</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge tone="success">Disponible</Badge>
            </CardContent>
          </Card>
          <Card variant="ivory">
            <CardHeader>
              <CardTitle>Carte ivoire</CardTitle>
              <CardDescription>Surface claire pour contraste.</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge tone="warning">En attente</Badge>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Button variant="primary">Réserver</Button>
          <Button variant="secondary">Voir la flotte</Button>
          <Button variant="ghost">En savoir plus</Button>
          <Button variant="danger">Annuler</Button>
          <Button variant="primary" loading>Chargement</Button>
        </div>

        <div className="mt-12 max-w-md space-y-4">
          <Input label="Nom complet" placeholder="Votre nom" />
          <Input label="Email" type="email" placeholder="vous@exemple.com" error="Email invalide" />
        </div>

        <ScrollReveal className="mt-16">
          <Card variant="default" padding="lg">
            <p className="text-text-secondary">Section révélée au défilement (respecte prefers-reduced-motion).</p>
          </Card>
        </ScrollReveal>
      </Container>
    </div>
  );
};

export default DesignSystem;
