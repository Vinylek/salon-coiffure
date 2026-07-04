import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function AdminHairdressers() {
  const [hairdressers, setHairdressers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadHairdressers() {
    try {
      const res = await api.get("/hairdressers");
      setHairdressers(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger les coiffeurs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHairdressers();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Le nom du coiffeur est requis.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/hairdressers", { name: name.trim(), photoUrl: "/placeholder-avatar.png" });
      setName("");
      await loadHairdressers();
    } catch (err) {
      setError(err.response?.data?.message || "Impossible d'ajouter ce coiffeur.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer ce coiffeur ?")) return;
    setError("");
    try {
      await api.delete(`/hairdressers/${id}`);
      await loadHairdressers();
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de supprimer ce coiffeur.");
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Gestion des coiffeurs</h1>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mb-8 flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-6 shadow-sm sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-gray-700">Nom du coiffeur</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          Ajouter
        </button>
      </form>

      {loading ? (
        <p className="text-gray-500">Chargement...</p>
      ) : hairdressers.length === 0 ? (
        <p className="text-gray-500">Aucun coiffeur enregistré.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hairdressers.map((h) => (
            <div
              key={h.id}
              className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
            >
              <img
                src={h.photoUrl || "/placeholder-avatar.png"}
                alt={h.name}
                className="h-14 w-14 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="font-medium text-gray-900">{h.name}</p>
              </div>
              <button
                onClick={() => handleDelete(h.id)}
                className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
