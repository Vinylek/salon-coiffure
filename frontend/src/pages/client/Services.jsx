import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

export default function Services() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      try {
        const res = await api.get("/services");
        if (!cancelled) setServices(res.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || "Impossible de charger les services.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadServices();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500">Chargement des services...</p>;
  }

  if (error) {
    return <p className="rounded-md bg-red-50 p-4 text-center text-red-700">{error}</p>;
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Nos services</h1>

      {services.length === 0 ? (
        <p className="text-gray-500">Aucun service disponible pour le moment.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
            >
              <img
                src={service.imageUrl || "/placeholder-service.png"}
                alt={service.name}
                className="h-40 w-full object-cover"
              />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h2 className="text-lg font-semibold text-gray-900">{service.name}</h2>
                {service.description && (
                  <p className="flex-1 text-sm text-gray-500">{service.description}</p>
                )}
                <div className="flex items-center justify-between pt-2 text-sm">
                  <span className="font-medium text-brand-700">{Number(service.price).toFixed(2)} €</span>
                  <span className="text-gray-400">{service.duration} min</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          to="/reserver"
          className="inline-block rounded-md bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          Prendre rendez-vous
        </Link>
      </div>
    </div>
  );
}
