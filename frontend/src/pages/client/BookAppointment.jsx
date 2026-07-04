import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export default function BookAppointment() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [hairdressers, setHairdressers] = useState([]);
  const [form, setForm] = useState({ serviceId: "", hairdresserId: "", date: todayIso() });
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadOptions() {
      try {
        const [servicesRes, hairdressersRes] = await Promise.all([
          api.get("/services"),
          api.get("/hairdressers"),
        ]);
        setServices(servicesRes.data);
        setHairdressers(hairdressersRes.data);
        if (servicesRes.data.length > 0) {
          setForm((f) => ({ ...f, serviceId: String(servicesRes.data[0].id) }));
        }
      } catch (err) {
        setError(err.response?.data?.message || "Impossible de charger les options de réservation.");
      } finally {
        setLoadingOptions(false);
      }
    }
    loadOptions();
  }, []);

  useEffect(() => {
    if (!form.serviceId || !form.date) {
      setSlots([]);
      return;
    }

    let cancelled = false;
    setLoadingSlots(true);
    setSelectedSlot(null);
    setError("");

    api
      .get("/appointments/availability", {
        params: {
          date: form.date,
          serviceId: form.serviceId,
          hairdresserId: form.hairdresserId || undefined,
        },
      })
      .then((res) => {
        if (!cancelled) setSlots(res.data.slots);
      })
      .catch((err) => {
        if (!cancelled) {
          setSlots([]);
          setError(err.response?.data?.message || "Impossible de charger les créneaux disponibles.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [form.serviceId, form.hairdresserId, form.date]);

  const selectedService = useMemo(
    () => services.find((s) => String(s.id) === form.serviceId),
    [services, form.serviceId]
  );

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSuccess("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.serviceId || !selectedSlot) {
      setError("Merci de choisir un service et un créneau horaire.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/appointments", {
        serviceId: Number(form.serviceId),
        hairdresserId: form.hairdresserId ? Number(form.hairdresserId) : undefined,
        startAt: selectedSlot,
      });
      setSuccess("Rendez-vous confirmé !");
      setTimeout(() => navigate("/mes-rendez-vous"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de créer le rendez-vous.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingOptions) {
    return <p className="text-center text-gray-500">Chargement...</p>;
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Prendre rendez-vous</h1>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        {error && (
          <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-md bg-green-50 px-4 py-2 text-sm text-green-700" role="status">
            {success}
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="serviceId">
            Service
          </label>
          <select
            id="serviceId"
            name="serviceId"
            value={form.serviceId}
            onChange={handleChange}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {Number(s.price).toFixed(2)} € ({s.duration} min)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="hairdresserId">
            Coiffeur (optionnel)
          </label>
          <select
            id="hairdresserId"
            name="hairdresserId"
            value={form.hairdresserId}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="">Sans préférence</option>
            {hairdressers.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="date">
            Date
          </label>
          <input
            id="date"
            name="date"
            type="date"
            min={todayIso()}
            value={form.date}
            onChange={handleChange}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <p className="mt-1 text-xs text-gray-400">Ouvert du lundi au samedi, de 9h à 19h.</p>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Créneaux disponibles</p>
          {loadingSlots ? (
            <p className="text-sm text-gray-500">Recherche des créneaux...</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-gray-500">Aucun créneau disponible ce jour-là.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((slot) => {
                const isSelected = selectedSlot === slot.start;
                return (
                  <button
                    type="button"
                    key={slot.start}
                    disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot.start)}
                    className={`rounded-md border px-2 py-1.5 text-sm transition-colors ${
                      !slot.available
                        ? "cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300"
                        : isSelected
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-gray-300 text-gray-700 hover:border-brand-400 hover:text-brand-700"
                    }`}
                  >
                    {formatTime(slot.start)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selectedService && selectedSlot && (
          <p className="text-sm text-gray-500">
            Récapitulatif : <strong>{selectedService.name}</strong> le{" "}
            <strong>{new Date(selectedSlot).toLocaleDateString("fr-FR")}</strong> à{" "}
            <strong>{formatTime(selectedSlot)}</strong>.
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !selectedSlot}
          className="w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? "Confirmation..." : "Confirmer le rendez-vous"}
        </button>
      </form>
    </div>
  );
}
