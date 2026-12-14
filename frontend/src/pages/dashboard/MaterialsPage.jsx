import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Package,
  Plus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  createMaterial,
  fetchMaterialPrices,
  fetchMaterials,
  recordMaterialPrice,
} from '../../services/materialService';

export default function MaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [priceSeries, setPriceSeries] = useState([]);
  const [forecastNote, setForecastNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [priceForm, setPriceForm] = useState({
    material_id: '',
    unit_price: '',
    supplier: '',
    recorded_date: new Date().toISOString().slice(0, 10),
  });

  const [newMatForm, setNewMatForm] = useState({
    name: '',
    unit: '',
    category: '',
    description: '',
  });
  const [showAddMat, setShowAddMat] = useState(false);

  const loadMaterials = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchMaterials();
      const list = res?.materials || [];
      setMaterials(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setPriceForm((prev) => ({ ...prev, material_id: String(list[0].id) }));
      }
    } catch (err) {
      setError(err?.message || 'Unable to load materials catalog.');
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const loadSeries = useCallback(async (matId) => {
    if (!matId) return;
    try {
      const res = await fetchMaterialPrices(matId);
      const observed = (res?.observed_prices || []).map((row) => ({
        date: row.recorded_date,
        observedPrice: row.unit_price,
        forecastPrice: null,
        supplier: row.supplier,
      }));
      const forecast = (res?.forecast_prices || []).map((row) => ({
        date: row.recorded_date,
        observedPrice: null,
        forecastPrice: row.unit_price,
      }));

      // Bridge last observed point cleanly into dashed forecast line
      if (observed.length > 0 && forecast.length > 0) {
        observed[observed.length - 1].forecastPrice =
          observed[observed.length - 1].observedPrice;
      }

      setPriceSeries([...observed, ...forecast]);
      setForecastNote(res?.forecast_note || '');
    } catch (err) {
      setError(err?.message || 'Unable to load price history.');
    }
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadSeries(selectedId);
    }
  }, [selectedId, loadSeries]);

  const handleRecordPrice = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');

    if (!priceForm.material_id || Number(priceForm.unit_price) <= 0 || !priceForm.supplier.trim()) {
      setError('Type correctly: Select a material, enter a positive price, and enter supplier name.');
      return;
    }

    try {
      const res = await recordMaterialPrice({
        material_id: Number(priceForm.material_id),
        unit_price: Number(priceForm.unit_price),
        supplier: priceForm.supplier.trim(),
        recorded_date: priceForm.recorded_date,
      });
      setStatusMsg(res?.message || 'Observed price saved to MySQL.');
      setPriceForm((prev) => ({ ...prev, unit_price: '', supplier: '' }));
      setSelectedId(Number(priceForm.material_id));
      await loadMaterials();
      await loadSeries(Number(priceForm.material_id));
    } catch (err) {
      setError(err?.message || 'Failed to record supplier price.');
    }
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      const res = await createMaterial(newMatForm);
      setStatusMsg(res?.message || 'Material added.');
      setNewMatForm({ name: '', unit: '', category: '', description: '' });
      setShowAddMat(false);
      await loadMaterials();
    } catch (err) {
      setError(err?.message || 'Failed to add material.');
    }
  };

  const activeMat = materials.find((m) => m.id === selectedId);

  return (
    <div className="space-y-6">
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-2xl border border-orange/40 bg-amber-50 p-4 text-xs text-navy"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
        <span>
          <strong>Observed Market Data vs. Forecasts:</strong> Current rates come strictly from
          authorized supplier updates stored in MySQL. Modeled forecast points (dashed line) appear
          separately only once at least 2 historical prices are logged.
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Materials Grid */}
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold text-navy">Tracked Construction Materials</h2>
        <button
          type="button"
          onClick={() => setShowAddMat((prev) => !prev)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-orange hover:text-navy"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Material</span>
        </button>
      </div>

      {showAddMat && (
        <form
          onSubmit={handleAddMaterial}
          className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            placeholder="Material Name (e.g., Ready-Mix Concrete)"
            value={newMatForm.name}
            onChange={(e) => setNewMatForm((p) => ({ ...p, name: e.target.value }))}
            className="min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Unit (e.g., Cubic Meter)"
            value={newMatForm.unit}
            onChange={(e) => setNewMatForm((p) => ({ ...p, unit: e.target.value }))}
            className="min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Category (e.g., Concrete)"
            value={newMatForm.category}
            onChange={(e) => setNewMatForm((p) => ({ ...p, category: e.target.value }))}
            className="min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-orange px-4 text-sm font-bold text-navy hover:bg-orange-hover"
          >
            Save Material
          </button>
        </form>
      )}

      {loading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-ink-muted">
          Loading materials...
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((mat) => {
            const isSelected = mat.id === selectedId;
            return (
              <button
                key={mat.id}
                type="button"
                onClick={() => {
                  setSelectedId(mat.id);
                  setPriceForm((prev) => ({ ...prev, material_id: String(mat.id) }));
                }}
                className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                  isSelected
                    ? 'border-orange bg-white ring-2 ring-orange/35 shadow-md'
                    : 'border-stone-200 bg-white hover:border-orange/50'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[0.68rem] font-semibold text-ink-muted uppercase">
                      {mat.category} &bull; {mat.unit}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold text-navy">{mat.name}</h3>
                  </div>
                  <Package className="h-5 w-5 text-orange-hover" aria-hidden="true" />
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-stone-100 pt-3">
                  <div>
                    <div className="font-mono text-xl font-bold text-navy">
                      {mat.current_price !== null
                        ? Number(mat.current_price).toLocaleString()
                        : 'No rate yet'}
                    </div>
                    <div className="mt-0.5 text-xs text-ink-muted">
                      {mat.supplier ? `${mat.supplier} (${mat.last_updated})` : 'Record supplier rate'}
                    </div>
                  </div>

                  {mat.price_change_pct !== null && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                        mat.price_change_pct >= 0
                          ? 'bg-red-50 text-red-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {mat.price_change_pct >= 0 ? (
                        <TrendingUp className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="h-3 w-3" aria-hidden="true" />
                      )}
                      {mat.price_change_pct > 0 ? `+${mat.price_change_pct}%` : `${mat.price_change_pct}%`}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Historical Chart & Record Price Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-navy">
                {activeMat ? `${activeMat.name} — Historical vs. Forecast Price` : 'Price Trend Chart'}
              </h2>
              <p className="text-xs text-ink-muted">{forecastNote}</p>
            </div>
          </div>

          <div className="mt-5 h-72 w-full">
            {priceSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={priceSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="observedPrice"
                    name="Observed Actual Price"
                    stroke="#1E1B18"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="forecastPrice"
                    name="Projected Trend Forecast"
                    stroke="#E59A1A"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{ r: 4 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-surface/60 p-6 text-center text-xs text-ink-muted">
                No observed supplier prices logged for this material yet. Use the form on the right
                to record verified price observations.
              </div>
            )}
          </div>
        </article>

        <form
          onSubmit={handleRecordPrice}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 className="font-display text-lg font-bold text-navy">Record Observed Supplier Price</h2>
          <p className="text-xs text-ink-muted">
            Log an authorized supplier quote or invoice price into MySQL `material_prices`.
          </p>

          <div>
            <label htmlFor="price-mat" className="block text-xs font-semibold text-navy">
              Material *
            </label>
            <select
              id="price-mat"
              value={priceForm.material_id}
              onChange={(e) => setPriceForm((p) => ({ ...p, material_id: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="price-val" className="block text-xs font-semibold text-navy">
              Observed Unit Price *
            </label>
            <input
              id="price-val"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="e.g., 415.00"
              value={priceForm.unit_price}
              onChange={(e) => setPriceForm((p) => ({ ...p, unit_price: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="price-sup" className="block text-xs font-semibold text-navy">
              Supplier Name *
            </label>
            <input
              id="price-sup"
              type="text"
              required
              placeholder="e.g., UltraTech Depot"
              value={priceForm.supplier}
              onChange={(e) => setPriceForm((p) => ({ ...p, supplier: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="price-date" className="block text-xs font-semibold text-navy">
              Observed Date *
            </label>
            <input
              id="price-date"
              type="date"
              required
              value={priceForm.recorded_date}
              onChange={(e) => setPriceForm((p) => ({ ...p, recorded_date: e.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-orange px-5 text-sm font-bold text-navy hover:bg-orange-hover"
          >
            Save Observed Price
          </button>
        </form>
      </div>
    </div>
  );
}
