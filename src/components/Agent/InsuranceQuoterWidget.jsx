import React, { useState, useEffect, useMemo } from 'react';
import {
  STATES_EN,
  STATES_ES,
  ENGINE_METADATA,
  calculateInsuranceQuote,
} from '../../utils/insuranceEngines.js';

function formatInitialFace(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return '';
  return String(Math.round(num));
}

const SWITCHER_LABELS = {
  'series-23': 'Series 23',
  journey: 'Journey',
  course: 'Course',
};

export default function InsuranceQuoterWidget({
  productId,
  initialFaceAmount,
  lang = 'en',
  availableProducts = [],
  onSwitchProduct,
}) {
  const meta = productId ? ENGINE_METADATA[productId] || null : null;
  const isEs = lang === 'es';
  const copy = meta ? (isEs ? meta.es : meta.en) : null;

  // Start open only on wide screens (>= 1360px) where centered quote card leaves clear right gutter
  const [isOpen, setIsOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1360 : false
  );
  const [isExpanded, setIsExpanded] = useState(false);

  const [faceAmount, setFaceAmount] = useState(() => formatInitialFace(initialFaceAmount));
  const [hasManualEdit, setHasManualEdit] = useState(false);
  const [age, setAge] = useState('65');
  const [stateCode, setStateCode] = useState('CA');
  const [coverage, setCoverage] = useState('first');
  const [term, setTerm] = useState(() => meta?.defaultTerm || '3');
  const [nglMode, setNglMode] = useState('monthly');
  const [payMethod, setPayMethod] = useState('eft');
  const [wellabeFreq, setWellabeFreq] = useState('1');

  // Reset default term when switching productId
  useEffect(() => {
    if (meta?.defaultTerm) {
      setTerm(meta.defaultTerm);
    }
  }, [productId, meta?.defaultTerm]);

  // Auto-sync faceAmount with quote grand total ONLY while agent has not manually edited it
  useEffect(() => {
    if (!hasManualEdit) {
      setFaceAmount(formatInitialFace(initialFaceAmount));
    }
  }, [initialFaceAmount, hasManualEdit]);

  // Escape key collapses expanded modal
  useEffect(() => {
    if (!isExpanded) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsExpanded(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded]);

  const statesList = isEs ? STATES_ES : STATES_EN;

  const result = useMemo(() => {
    if (!meta) return null;
    return calculateInsuranceQuote(
      productId,
      {
        faceAmountRaw: faceAmount,
        ageRaw: age,
        state: stateCode,
        coverage,
        term,
        mode: nglMode,
        payMethod,
        freq: Number(wellabeFreq) || 1,
      },
      lang
    );
  }, [meta, productId, faceAmount, age, stateCode, coverage, term, nglMode, payMethod, wellabeFreq, lang]);

  if (!meta || !copy || !result) {
    return null;
  }

  const defaultFormattedFace = formatInitialFace(initialFaceAmount);
  const showResetBtn = Boolean(
    hasManualEdit &&
    defaultFormattedFace &&
    faceAmount.trim() !== defaultFormattedFace
  );

  const handleFaceChange = (val) => {
    setHasManualEdit(true);
    setFaceAmount(val);
  };

  const handleResetFace = () => {
    setHasManualEdit(false);
    setFaceAmount(defaultFormattedFace);
  };

  const handleMinimize = () => {
    setIsOpen(false);
    setIsExpanded(false);
  };

  const isNgl = productId === 'series-23';
  const isJourney = productId === 'journey';
  const themeClass = `iqw-theme-${productId}`;

  return (
    <div className={`noprint ${themeClass}`}>
      {/* Dark blurred backdrop when expanded */}
      {isOpen && isExpanded && (
        <div
          className="iqw-backdrop"
          onClick={() => setIsExpanded(false)}
          aria-hidden="true"
        />
      )}

      {/* Minimized Bottom-Right Launcher Pill */}
      {!isOpen && (
        <button
          type="button"
          className="iqw-launcher-btn"
          onClick={() => setIsOpen(true)}
          aria-label={copy.launcherLabel}
        >
          <span className="iqw-launcher-logo-wrap">
            <img src={meta.logo} alt={copy.logoAlt} className="iqw-launcher-logo" />
          </span>
          <span>{copy.launcherLabel}</span>
        </button>
      )}

      {/* Floating Widget Shell (Compact 340px or Expanded 680px Modal) */}
      {isOpen && (
        <div
          className={`iqw-shell${isExpanded ? ' iqw-expanded' : ''}`}
          role={isExpanded ? 'dialog' : 'region'}
          aria-modal={isExpanded ? 'true' : undefined}
          aria-label={copy.launcherLabel}
        >
          {/* Header */}
          <div className="iqw-header">
            <div className="iqw-header-brand">
              <div className="iqw-logo-box">
                <img src={meta.logo} alt={copy.logoAlt} className="iqw-logo-img" />
              </div>
              <div>
                <div className="iqw-header-title">{copy.headerTitle}</div>
                <div className="iqw-header-subtitle">{copy.headerSubtitle}</div>
              </div>
            </div>

            <div className="iqw-header-controls">
              <button
                type="button"
                className="iqw-icon-btn"
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isEs ? 'Expandir / reducir' : 'Expand / Compact'}
                aria-label={isEs ? 'Expandir / reducir' : 'Expand / Compact'}
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </button>
              <button
                type="button"
                className="iqw-icon-btn"
                onClick={handleMinimize}
                title={isEs ? 'Minimizar' : 'Minimize'}
                aria-label={isEs ? 'Minimizar' : 'Minimize'}
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Quick Switch Product Bar (shown when home has 2+ assigned products) */}
          {Array.isArray(availableProducts) &&
            availableProducts.length > 1 &&
            typeof onSwitchProduct === 'function' && (
              <div
                className="iqw-switcher-bar"
                role="tablist"
                aria-label={isEs ? 'Cambiar producto' : 'Switch Product'}
              >
                <span className="iqw-switcher-label">
                  {isEs ? 'Cambiar producto:' : 'Switch Product:'}
                </span>
                <div className="iqw-switcher-pills">
                  {availableProducts
                    .filter((pid) => Boolean(ENGINE_METADATA[pid]))
                    .map((pid) => {
                      const active = pid === productId;
                      return (
                        <button
                          key={pid}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            if (!active) onSwitchProduct(pid);
                          }}
                          className={`iqw-switcher-pill iqw-pill-${pid}${active ? ' is-active' : ''}`}
                        >
                          {SWITCHER_LABELS[pid] || pid}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

          {/* Scrollable Body */}
          <div className="iqw-scroll-body">
            {result.sub && (
              <div className="iqw-status-sub" role="status">
                {result.sub}
              </div>
            )}

            <div className="iqw-form-grid">
              {/* Face Amount */}
              <div className="iqw-field">
                <div className="iqw-label-row">
                  <label htmlFor="iqw-face-input" className="iqw-label">
                    {isEs ? 'Monto de cobertura ($)' : 'Face Amount ($)'}
                  </label>
                  {showResetBtn && (
                    <button
                      type="button"
                      className="iqw-reset-link"
                      onClick={handleResetFace}
                    >
                      ↺ {isEs ? 'Restablecer al total' : 'Reset to quote total'}
                    </button>
                  )}
                </div>
                <input
                  id="iqw-face-input"
                  type="text"
                  inputMode="decimal"
                  placeholder={isEs ? 'Ej. 10000' : 'e.g. 10000'}
                  value={faceAmount}
                  onChange={(e) => handleFaceChange(e.target.value)}
                  className="iqw-input"
                />
              </div>

              {/* Age */}
              <div className="iqw-field">
                <label htmlFor="iqw-age-input" className="iqw-label">
                  {copy.ageLabel}
                </label>
                <input
                  id="iqw-age-input"
                  type="number"
                  min={meta.minAge}
                  max={meta.maxAge}
                  step="1"
                  value={age}
                  onWheel={(e) => e.target.blur()}
                  onChange={(e) => setAge(e.target.value)}
                  className="iqw-input"
                />
              </div>

              {/* State */}
              <div className="iqw-field">
                <label htmlFor="iqw-state-select" className="iqw-label">
                  {isEs ? 'Estado' : 'State'}
                </label>
                <select
                  id="iqw-state-select"
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  className="iqw-select"
                >
                  {statesList.map(([abbr, name]) => (
                    <option key={abbr} value={abbr}>
                      {abbr} - {name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Coverage Type */}
              <div className="iqw-field">
                <span className="iqw-label">
                  {isEs ? 'Tipo de cobertura' : 'Coverage Type'}
                </span>
                <div className="iqw-btn-row-2">
                  <button
                    type="button"
                    onClick={() => setCoverage('first')}
                    className={`iqw-toggle-btn${coverage === 'first' ? ' is-active' : ''}`}
                  >
                    {isEs ? 'Desde el primer día' : 'First Day'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverage('gi')}
                    className={`iqw-toggle-btn${coverage === 'gi' ? ' is-active' : ''}`}
                  >
                    {isEs ? 'Emisión garantizada' : 'Guaranteed Issue'}
                  </button>
                </div>
              </div>
            </div>

            {/* Pay Term */}
            <div className="iqw-field">
              <span className="iqw-label">{copy.termLabel}</span>
              <div className="iqw-btn-row-4">
                {copy.terms.map((tOpt) => (
                  <button
                    key={tOpt.value}
                    type="button"
                    onClick={() => setTerm(tOpt.value)}
                    className={`iqw-term-btn${term === tOpt.value ? ' is-active' : ''}`}
                  >
                    {tOpt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Mode (NGL) vs Payment Method + Frequency (Wellabe) */}
            {isNgl ? (
              <div className="iqw-field">
                <label htmlFor="iqw-ngl-mode" className="iqw-label">
                  {isEs ? 'Frecuencia de pago' : 'Payment Mode'}
                </label>
                <select
                  id="iqw-ngl-mode"
                  value={nglMode}
                  onChange={(e) => setNglMode(e.target.value)}
                  disabled={term === '1'}
                  className="iqw-select"
                >
                  <option value="monthly">{isEs ? 'Mensual (EFT)' : 'Monthly (EFT)'}</option>
                  <option value="quarterly">{isEs ? 'Trimestral (3 meses)' : 'Quarterly (3 mos)'}</option>
                  <option value="semi">{isEs ? 'Semestral (6 meses)' : 'Semi-Annual (6 mos)'}</option>
                  <option value="annual">{isEs ? 'Anual (12 meses)' : 'Annual (12 mos)'}</option>
                </select>
              </div>
            ) : (
              <div className="iqw-btn-row-2 iqw-method-freq-row">
                <div className="iqw-field">
                  <span className="iqw-label">{isEs ? 'Método de pago' : 'Payment Method'}</span>
                  <div className="iqw-btn-row-2">
                    <button
                      type="button"
                      onClick={() => setPayMethod('eft')}
                      className={`iqw-toggle-btn${payMethod === 'eft' ? ' is-active' : ''}`}
                    >
                      {isEs ? 'EFT / Banco' : 'EFT / Bank'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayMethod('card')}
                      className={`iqw-toggle-btn${payMethod === 'card' ? ' is-active' : ''}`}
                    >
                      {isEs ? 'Tarjeta (est.)' : 'Card (est.)'}
                    </button>
                  </div>
                </div>

                <div className="iqw-field">
                  <label htmlFor="iqw-wellabe-freq" className="iqw-label">
                    {isEs ? 'Frecuencia' : 'Frequency'}
                  </label>
                  <select
                    id="iqw-wellabe-freq"
                    value={wellabeFreq}
                    onChange={(e) => setWellabeFreq(e.target.value)}
                    disabled={isJourney && term === '1'}
                    className="iqw-select iqw-select-sm"
                  >
                    <option value="1">{isEs ? 'EFT mensual' : 'Monthly EFT'}</option>
                    <option value="3">{isEs ? 'Trimestral (est.)' : 'Quarterly (est.)'}</option>
                    <option value="6">{isEs ? 'Semestral (est.)' : 'Semi-Annual (est.)'}</option>
                    <option value="12">{isEs ? 'Anual (est.)' : 'Annual (est.)'}</option>
                  </select>
                </div>
              </div>
            )}

            {/* Estimated Premium Result Box */}
            <div className="iqw-quote-box">
              <div className="iqw-quote-label">{result.label}</div>
              <div className="iqw-quote-value">{result.value}</div>
            </div>

            {/* 25-Month Guaranteed Issue Schedule */}
            {result.gi && (
              <div className="iqw-gi-section">
                {result.gi.variant === 'ngl' ? (
                  <>
                    <div className="iqw-gi-ngl-header">
                      <span>{result.gi.heading}</span>
                      <span className="iqw-gi-ngl-badge">{result.gi.badge}</span>
                    </div>
                    <div className="iqw-table-wrap">
                      <table className="iqw-table">
                        <thead>
                          <tr>
                            {result.gi.headers.map((h) => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {result.gi.rows.map((r) => (
                            <tr key={r.month}>
                              <td className="iqw-td-bold">{r.month}</td>
                              <td>{r.col2}</td>
                              <td>{r.col3}</td>
                              <td className="iqw-td-accent">{r.col4}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="iqw-gi-footnote">{result.gi.footnote}</p>
                  </>
                ) : (
                  <div className="iqw-gi-wellabe-box">
                    <div className="iqw-gi-wellabe-title">{result.gi.heading}</div>
                    <div className="iqw-gi-wellabe-term">{result.gi.termLabel}</div>
                    <div className="iqw-gi-wellabe-warning">{result.gi.warning}</div>
                    <div className="iqw-table-wrap">
                      <table className="iqw-table">
                        <thead>
                          <tr>
                            {result.gi.headers.map((h) => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {result.gi.rows.map((r) => (
                            <tr key={r.month}>
                              <td>{r.month}</td>
                              <td>{r.col2}</td>
                              <td>{r.col3}</td>
                              <td className="iqw-td-bold">{r.col4}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="iqw-footer">
            <span>{copy.footerLeft}</span>
            <span>{copy.footerRight}</span>
          </div>
        </div>
      )}
    </div>
  );
}
