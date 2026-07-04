import { useEffect, useState } from "react";
import api from "../../api/axios";

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function shiftDate(dateStr, days) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export default function AdminAppointments() {
  const [date, setDate] = useState(todayIso());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  async function loadAppointments() {
    setLoading(true);
    setError("");
    try {
      const from = `${date}T00:00:00`;
      const to = `${date}T23:59:59`;
      const res = await api.get("/appointments", { params: { from, to } });
      setAppointments(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger les rendez-vous.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  async function handleCancel(id) {
    if (!window.confirm("Annuler ce rendez-vous ?")) return;
    setCancellingId(id);
    try {
      await api.delete(`/appointments/${id}`);
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || "Impossible d'annuler ce rendez-vous.");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Rendez-vous</h1>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setDate((d) => shiftDate(d, -1))}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
        >
          ← Jour précédent
        </button>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <button
          onClick={() => setDate((d) => shiftDate(d, 1))}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
        >
          Jour suivant →
        </button>
        <button
          onClick={() => setDate(todayIso())}
          className="rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Aujourd'hui
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">Chargement...</p>
      ) : appointments.length === 0 ? (
        <p className="text-gray-500">Aucun rendez-vous ce jour-là.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Heure</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Client</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Service</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Coiffeur</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 text-gray-900">
                    {formatTime(a.startAt)} – {formatTime(a.endAt)}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {a.User?.name}
                    <div className="text-xs text-gray-400">{a.User?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{a.Service?.name}</td>
                  <td className="px-4 py-3 text-gray-700">{a.Hairdresser?.name || "Sans préférence"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        a.status === "cancelled" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
                      }`}
                    >
                      {a.status === "cancelled" ? "Annulé" : "Confirmé"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {a.status === "confirmed" && (
                      <button
                        onClick={() => handleCancel(a.id)}
                        disabled={cancellingId === a.id}
                        className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        Annuler
                      </button>
                    )}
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
