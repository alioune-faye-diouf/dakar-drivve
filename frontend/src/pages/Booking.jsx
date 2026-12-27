import { useParams } from 'react-router-dom';
import { Container, SectionHeading } from '../components/ui';
import BookingForm from '../components/BookingForm';
import usePageMeta from '../hooks/usePageMeta';

const Booking = () => {
  const { carId } = useParams();

  usePageMeta(
    'Réservation — DAKAR DRIVE',
    'Réservez un véhicule premium à Dakar : choisissez visuellement votre véhicule, indiquez vos dates et vérifiez le montant calculé par le serveur.',
  );

  return (
    <div className="min-h-screen bg-bg pb-20 pt-28">
      <Container size="md">
        <SectionHeading
          eyebrow="Réservation"
          title="Réservez votre véhicule de luxe"
          description="Choisissez votre véhicule, renseignez vos informations et vos dates. La disponibilité et le montant final sont vérifiés par le serveur."
          align="center"
          className="mx-auto mb-8 sm:mb-10"
        />
        <p className="mx-auto mb-8 max-w-2xl text-center text-xs text-text-secondary">
          Site de démonstration portfolio : la flotte, les tarifs et les coordonnées sont fictifs.
        </p>
        <BookingForm preselectedCarId={carId} />
      </Container>
    </div>
  );
};

export default Booking;
