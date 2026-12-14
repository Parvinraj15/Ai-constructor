import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  Cpu,
  Database,
  GitBranch,
  Info,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { RESEARCH_CONTENT } from '../../data/landingContent';
import { fetchModelMetrics } from '../../services/mlService';

const TABS = [
  { id: 'overview', label: 'Background & Gap', icon: BookOpen },
  { id: 'algorithms', label: 'ML Algorithms', icon: Cpu },
  { id: 'architecture', label: 'Dataset & Architecture', icon: Database },
  { id: 'metrics', label: 'Evaluation Metrics', icon: TrendingUp },
];

export default function ResearchSection() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mlMetrics, setMlMetrics] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    fetchModelMetrics()
      .then((res) => {
        if (res?.models_trained) setMlMetrics(res);
      })
      .catch(() => {});
  }, []);

  return (
    <section
      id="research"
      tabIndex={-1}
      className="relative overflow-hidden bg-navy py-20 text-white sm:py-24 lg:py-28"
    >
      <div aria-hidden="true" className="blueprint-grid-dark absolute inset-0 opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-navy-dark/80 px-4 py-1 text-xs font-bold tracking-wider text-orange uppercase">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              Final-Year Research Methodology
            </span>
            <h2 className="section-heading mt-4 font-display font-extrabold text-white">
              Research Framework &amp; Machine Learning Design
            </h2>
            <p className="mt-4 text-base text-stone-300 sm:text-lg">
              Transparent separation between regression-based cost estimation, classification-based
              delay risk prediction, and empirical evaluation protocols.
            </p>
          </div>

          {/* Transparent Academic Integrity Notice */}
          <div className="flex max-w-md items-start gap-3 rounded-xl border border-orange/35 bg-navy-dark/85 p-4 text-xs leading-relaxed text-stone-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
            <span>
              <strong className="text-white">Experimental Integrity:</strong> Benchmark scores
              (MAE, RMSE, MAPE, R², Accuracy, F1, ROC-AUC) are populated strictly after model
              training &amp; evaluation in Stages 5–6—never fabricated upfront.
            </span>
          </div>
        </div>

        {/* Accessible Tab Controls */}
        <div
          role="tablist"
          aria-label="Research documentation sections"
          className="mt-10 flex flex-wrap gap-2 border-b border-white/15 pb-4"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                id={`research-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`research-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                  selected
                    ? 'bg-orange text-navy shadow-md shadow-orange/25'
                    : 'border border-white/15 bg-white/5 text-stone-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="mt-8">
          {activeTab === 'overview' && (
            <motion.div
              role="tabpanel"
              id="research-panel-overview"
              aria-labelledby="research-tab-overview"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="grid gap-6 md:grid-cols-2"
            >
              <article className="rounded-2xl border border-white/12 bg-navy-light/60 p-6">
                <h3 className="font-display text-lg font-bold text-orange">
                  {RESEARCH_CONTENT.background.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-200">
                  {RESEARCH_CONTENT.background.text}
                </p>
              </article>

              <article className="rounded-2xl border border-white/12 bg-navy-light/60 p-6">
                <h3 className="font-display text-lg font-bold text-orange">
                  {RESEARCH_CONTENT.researchGap.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-200">
                  {RESEARCH_CONTENT.researchGap.text}
                </p>
              </article>

              <article className="rounded-2xl border border-white/12 bg-navy-light/60 p-6">
                <h3 className="font-display text-lg font-bold text-white">
                  {RESEARCH_CONTENT.existingSystem.title}
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-stone-300">
                  {RESEARCH_CONTENT.existingSystem.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="rounded-2xl border border-orange/35 bg-navy-dark/80 p-6">
                <h3 className="font-display text-lg font-bold text-white">
                  {RESEARCH_CONTENT.proposedSystem.title}
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-stone-200">
                  {RESEARCH_CONTENT.proposedSystem.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </motion.div>
          )}

          {activeTab === 'algorithms' && (
            <motion.div
              role="tabpanel"
              id="research-panel-algorithms"
              aria-labelledby="research-tab-algorithms"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="grid gap-6 lg:grid-cols-2"
            >
              {RESEARCH_CONTENT.algorithms.map((group) => (
                <article
                  key={group.task}
                  className="rounded-2xl border border-white/12 bg-navy-light/65 p-6"
                >
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-orange uppercase">
                    <Activity className="h-4 w-4" aria-hidden="true" />
                    <span>Supervised Learning Task</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-white">
                    {group.task}
                  </h3>
                  <p className="mt-2 text-sm text-stone-300">{group.description}</p>

                  <div className="mt-5 space-y-3">
                    {group.models.map((m) => (
                      <div
                        key={m.name}
                        className="rounded-xl border border-white/10 bg-navy-dark/70 p-4"
                      >
                        <div className="font-display text-base font-bold text-white">
                          {m.name}
                        </div>
                        <div className="mt-1 text-xs text-stone-300">{m.role}</div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </motion.div>
          )}

          {activeTab === 'architecture' && (
            <motion.div
              role="tabpanel"
              id="research-panel-architecture"
              aria-labelledby="research-tab-architecture"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="grid gap-8 lg:grid-cols-12"
            >
              <div className="space-y-4 lg:col-span-5">
                <h3 className="font-display text-lg font-bold text-orange">
                  Dataset Design Specifications
                </h3>
                {RESEARCH_CONTENT.datasets.map((ds) => (
                  <div
                    key={ds.name}
                    className="rounded-xl border border-white/12 bg-navy-light/60 p-4"
                  >
                    <h4 className="font-display text-base font-bold text-white">{ds.name}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                      {ds.features}
                    </p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-7">
                <h3 className="font-display text-lg font-bold text-orange">
                  Four-Tier System Architecture
                </h3>
                <div className="mt-4 space-y-3">
                  {RESEARCH_CONTENT.architectureLayers.map((layer, idx) => (
                    <div
                      key={layer.layer}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-white/12 bg-navy-dark/80 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange/15 font-mono text-xs font-bold text-orange">
                          L{idx + 1}
                        </span>
                        <div>
                          <div className="font-display text-sm font-bold text-white">
                            {layer.layer}
                          </div>
                          <div className="mt-0.5 text-xs text-stone-300">{layer.role}</div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-white/15 bg-white/5 px-3 py-1 font-mono text-[0.7rem] text-orange">
                        {layer.tech}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'metrics' && (
            <motion.div
              role="tabpanel"
              id="research-panel-metrics"
              aria-labelledby="research-tab-metrics"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="grid gap-6 lg:grid-cols-2"
            >
              <div className="overflow-hidden rounded-2xl border border-white/12 bg-navy-light/65">
                <div className="border-b border-white/10 bg-navy-dark/70 px-6 py-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange uppercase">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    <span>Regression Evaluation</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    Cost Estimation Metrics
                  </h3>
                </div>
                <div className="overflow-x-auto p-4">
                  <table className="w-full text-left text-sm">
                    <caption className="visually-hidden">
                      Cost estimation regression evaluation metrics
                    </caption>
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-stone-400 uppercase">
                        <th scope="col" className="py-2.5 pr-4">
                          {mlMetrics ? 'Model' : 'Metric'}
                        </th>
                        <th scope="col" className="py-2.5 pr-4">
                          {mlMetrics ? 'MAE / RMSE' : 'Definition'}
                        </th>
                        <th scope="col" className="py-2.5">
                          {mlMetrics ? 'MAPE / R²' : 'Measured Value'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {mlMetrics?.cost_evaluation?.metrics
                        ? Object.entries(mlMetrics.cost_evaluation.metrics).map(([name, m]) => (
                            <tr key={name}>
                              <td className="py-3 pr-4 font-semibold text-white">{name}</td>
                              <td className="py-3 pr-4 font-mono text-xs text-stone-200">
                                {Number(m.MAE).toLocaleString()} / {Number(m.RMSE).toLocaleString()}
                              </td>
                              <td className="py-3 font-mono text-xs font-bold text-orange">
                                {m.MAPE}% / R² {m.R2}
                              </td>
                            </tr>
                          ))
                        : RESEARCH_CONTENT.evaluationMetrics.cost.map((row) => (
                            <tr key={row.metric}>
                              <td className="py-3 pr-4 font-mono font-bold text-orange">
                                {row.metric}
                              </td>
                              <td className="py-3 pr-4 text-stone-200">{row.fullName}</td>
                              <td className="py-3 font-mono text-xs text-stone-300">
                                {row.status}
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/12 bg-navy-light/65">
                <div className="border-b border-white/10 bg-navy-dark/70 px-6 py-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange uppercase">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    <span>Classification Evaluation</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    Delay Risk Prediction Metrics
                  </h3>
                </div>
                <div className="overflow-x-auto p-4">
                  <table className="w-full text-left text-sm">
                    <caption className="visually-hidden">
                      Delay risk classification evaluation metrics
                    </caption>
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-stone-400 uppercase">
                        <th scope="col" className="py-2.5 pr-4">
                          {mlMetrics ? 'Classifier' : 'Metric'}
                        </th>
                        <th scope="col" className="py-2.5 pr-4">
                          {mlMetrics ? 'Acc / F1' : 'Definition'}
                        </th>
                        <th scope="col" className="py-2.5">
                          {mlMetrics ? 'ROC-AUC' : 'Measured Value'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {mlMetrics?.delay_evaluation?.metrics
                        ? Object.entries(mlMetrics.delay_evaluation.metrics).map(([name, m]) => (
                            <tr key={name}>
                              <td className="py-3 pr-4 font-semibold text-white">{name}</td>
                              <td className="py-3 pr-4 font-mono text-xs text-stone-200">
                                {(m.Accuracy * 100).toFixed(1)}% / {(m.F1_Score * 100).toFixed(1)}%
                              </td>
                              <td className="py-3 font-mono text-xs font-bold text-orange">
                                {m.ROC_AUC}
                              </td>
                            </tr>
                          ))
                        : RESEARCH_CONTENT.evaluationMetrics.delay.map((row) => (
                            <tr key={row.metric}>
                              <td className="py-3 pr-4 font-mono font-bold text-orange">
                                {row.metric}
                              </td>
                              <td className="py-3 pr-4 text-stone-200">{row.fullName}</td>
                              <td className="py-3 font-mono text-xs text-stone-300">
                                {row.status}
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
