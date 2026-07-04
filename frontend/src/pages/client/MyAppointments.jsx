import { useEffect, useState } from "react";
import api from "../../api/axios";

const CANCELLATION_WINDOW_HOURS = 2;

function formatDateTime(iso) {
  return new Date(iso).toLocaleString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function canCancel(appointment) {
  if (appointment.status !== "confirmed") return false;
  const hoursUntil = (new Date(appointment.startAt) - new Date()) / (1000 * 60 * 60);
  return hoursUntil >= CANCELLATION_WINDOW_HOURS;
}

function AppointmentCard({ appointment, onCancel, cancelling }) {
  const isPast = new Date(appointment.startAt) < new Date();
  const statusLabel =
    appointment.status === "cancelled" ? "Annulé" : isPast ? "Terminé" : "Confirmé";
  const statusClass =
    appointment.status === "cancelled"
      ? "bg-red-50 text-red-700"
      : isPast
      ? "bg-gray-100 text-gray-500"
      : "bg-green-50 text-green-700";

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-gray-900">{appointment.Service?.name}</p>
        <p className="text-sm text-gray-500">{formatDateTime(appointment.startAt)}</p>
        <p className="text-sm text-gray-400">
          Coiffeur : {appointment.Hairdresser?.name || "Sans préférence"}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass}`}>{statusLabel}</span>
        {canCancel(appointment) && (
          <button
            onClick={() => onCancel(appointment.id)}
            disabled={cancelling}
            className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
          >
            Annuler
          </button>
        )}
      </div>
    </div>
  );
}

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  async function loadAppointments() {
    try {
      const res = await api.get("/appointments/me");
      setAppointments(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger vos rendez-vous.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCancel(id) {
    if (!window.confirm("Confirmer l'annulation de ce rendez-vous ?")) return;
    setCancellingId(id);
    setError("");
    try {
      await api.delete(`/appointments/${id}`);
      await loadAppointments();
    } catch (err) {
      setError(err.response?.data?.message || "Impossible d'annuler ce rendez-vous.");
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) {
    return <p className="text-center text-gray-500">Chargement...</p>;
  }

  const now = new Date();
  const upcoming = appointments.filter((a) => new Date(a.startAt) >= now && a.status === "confirmed");
  const past = appointments.filter((a) => new Date(a.startAt) < now || a.status === "cancelled");

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Mes rendez-vous</h1>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-gray-800">À venir</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-gray-500">Aucun rendez-vous à venir.</p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((a) => (
              <AppointmentCard
                key={a.id}
                appointment={a}
                onCancel={handleCancel}
                cancelling={cancellingId === a.id}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-800">Passés / annulés</h2>
        {past.length === 0 ? (
          <p className="text-sm text-gray-500">Aucun historique pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {past.map((a) => (
              <AppointmentCard
                key={a.id}
                appointment={a}
                onCancel={handleCancel}
                cancelling={cancellingId === a.id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
