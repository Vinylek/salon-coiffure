import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadClients() {
      try {
        const res = await api.get("/users/clients");
        if (!cancelled) setClients(res.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || "Impossible de charger les clients.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadClients();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="text-center text-gray-500">Chargement...</p>;
  }

  if (error) {
    return <p className="rounded-md bg-red-50 p-4 text-center text-red-700">{error}</p>;
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Clients</h1>

      {clients.length === 0 ? (
        <p className="text-gray-500">Aucun client inscrit pour le moment.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Nom</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Email</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Téléphone</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Rendez-vous</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Inscrit le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clients.map((client) => (
                <tr key={client.id}>
                  <td className="px-4 py-3 text-gray-900">{client.name}</td>
                  <td className="px-4 py-3 text-gray-700">{client.email}</td>
                  <td className="px-4 py-3 text-gray-700">{client.phone || "—"}</td>
                  <td className="px-4 py-3 text-gray-700">{client.appointmentsCount}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(client.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
