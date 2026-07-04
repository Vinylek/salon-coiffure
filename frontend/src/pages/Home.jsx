import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <h1 className="text-3xl font-semibold text-gray-900 sm:text-4xl">
        Bienvenue au Salon Élégance
      </h1>
      <p className="max-w-xl text-gray-500">
        Réservez votre rendez-vous en quelques clics : choisissez un service, une date,
        un horaire et, si vous le souhaitez, votre coiffeur préféré.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          to="/services"
          className="rounded-md bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          Voir les services
        </Link>

        {user ? (
          <Link
            to="/reserver"
            className="rounded-md border border-brand-600 px-5 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            Prendre rendez-vous
          </Link>
        ) : (
          <Link
            to="/inscription"
            className="rounded-md border border-brand-600 px-5 py-2.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            Créer un compte
          </Link>
        )}
      </div>
    </div>
  );
}
