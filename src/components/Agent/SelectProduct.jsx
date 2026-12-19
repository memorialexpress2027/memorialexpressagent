import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuote } from '../../context/QuoteContext.jsx';
import Button from '../common/Button.jsx';
import {
  UNDERWRITING_CONTENT,
  PRODUCT_THEMES,
  getAvailableProductsForHome,
} from '../../utils/underwritingData.js';

export default function SelectProduct({ onBack, onContinue }) {
  const { t } = useTranslation();
  const {
    lang,
    quote,
    selectedFuneralHome,
    selectProduct,
    addToast,
  } = useQuote();

  const isEs = lang === 'es';
  const home = selectedFuneralHome || quote?.selectedHomeObj || null;
  const copy = isEs ? UNDERWRITING_CONTENT.es : UNDERWRITING_CONTENT.en;

  const availableProductIds = useMemo(() => getAvailableProductsForHome(home), [home]);

  const availableRows = useMemo(
    () => copy.rows.filter((row) => availableProductIds.includes(row.id)),
    [copy.rows, availableProductIds]
  );

  const selectedProductId = quote?.selectedProduct || '';
  const isSelectedValid = Boolean(selectedProductId && availableProductIds.includes(selectedProductId));

  const handleSelectCard = (productId) => {
    selectProduct?.(productId);
  };

  const handleContinueClick = () => {
    if (!isSelectedValid) {
      addToast?.(
        isEs
          ? 'Por favor seleccione un producto de seguro antes de continuar.'
          : 'Please select an insurance product before continuing.',
        'error'
      );
      return;
    }
    if (onContinue) {
      onContinue(selectedProductId);
    }
  };

  return (
    <div>
      {home?.name && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            padding: '7px 14px',
            marginBottom: '14px',
            fontSize: '13.5px',
            fontWeight: 700,
            color: '#183655',
          }}
        >
          <span>🏛️</span>
          <span>
            {isEs ? 'Funeraria seleccionada: ' : 'Selected Funeral Home: '}
            <strong style={{ color: '#0f172a' }}>{home.name}</strong>
          </span>
        </div>
      )}

      <h1 className="page-title">
        {isEs ? 'Seleccionar Producto de Seguro' : 'Select Insurance Product'}
      </h1>
      <p className="page-subtitle">
        {isEs
          ? 'Revise las preguntas de salud y condiciones de suscripción, luego seleccione el producto de seguro para esta cotización.'
          : 'Review the health questionnaire and underwriting terms below, then select the insurance product for this quote.'}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '28px' }}>
        {availableRows.map((row) => {
          const theme = PRODUCT_THEMES[row.id];
          const isSelected = selectedProductId === row.id;

          return (
            <div
              key={row.id}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onClick={() => handleSelectCard(row.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectCard(row.id);
                }
              }}
              style={{
                borderRadius: '14px',
                border: isSelected ? `2.5px solid ${theme.accentBorder}` : '1.5px solid #cbd5e1',
                backgroundColor: isSelected ? theme.selectedBg : '#ffffff',
                boxShadow: isSelected
                  ? '0 10px 24px rgba(15, 23, 42, 0.10)'
                  : '0 2px 8px rgba(15, 23, 42, 0.04)',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Top Color Accent Bar */}
              <div
                style={{
                  height: '5px',
                  backgroundColor: theme.accentBg,
                }}
              />

              {/* Card Header: Plan Title + Carrier Logo + Selection Indicator */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  padding: '14px 18px',
                  borderBottom: '1px solid #e2e8f0',
                  backgroundColor: isSelected ? theme.selectedBg : '#fafbfc',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      border: isSelected ? `2px solid ${theme.accentBorder}` : '2px solid #94a3b8',
                      backgroundColor: isSelected ? theme.accentBg : '#ffffff',
                      color: isSelected ? theme.bannerText : 'transparent',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    ✓
                  </div>

                  <div>
                    <div
                      className={`plan-title plan-title--${row.id}`}
                      style={{ marginBottom: '2px', fontSize: '19px' }}
                    >
                      {row.planTitle}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {theme?.logo && (
                        <img
                          src={theme.logo}
                          alt={theme.logoAlt}
                          className="carrier-logo-img"
                          style={{ margin: 0, height: '22px' }}
                        />
                      )}
                      <span className="carrier-badge">{row.carrier}</span>
                    </div>
                  </div>
                </div>

                <span
                  style={{
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '12.5px',
                    fontWeight: 750,
                    backgroundColor: isSelected ? theme.accentBg : '#f1f5f9',
                    color: isSelected ? theme.bannerText : '#475569',
                    border: isSelected ? `1px solid ${theme.bannerBorder}` : '1px solid #cbd5e1',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isSelected
                    ? (isEs ? '✓ Producto Seleccionado' : '✓ Selected Product')
                    : (isEs ? 'Seleccionar Producto' : 'Select Product')}
                </span>
              </div>

              {/* Card Body: Health Questionnaire + Status Cards */}
              <div className="select-product-card-body">
                {/* Left: Health Questionnaire */}
                <div className="select-product-questions">
                  <div
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 750,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: '#64748b',
                      marginBottom: '8px',
                    }}
                  >
                    {copy.columns.questions}
                  </div>

                  {row.type === 'statement' && (
                    <>
                      <p className="underwriting-question-text">
                        <strong>{row.statementLead}</strong>{' '}
                        {row.statementParts[0]}
                        <strong>{row.statementParts[1]}</strong>
                        {row.statementParts[2]}
                        <strong>{row.statementParts[3]}</strong>
                        {row.statementParts[4]}
                      </p>
                      <div className="condition-grid">
                        {row.conditions.map((cond) => (
                          <span key={cond} className="condition-pill">
                            {cond}
                          </span>
                        ))}
                      </div>
                    </>
                  )}

                  {row.type === 'numbered-with-pills' && (
                    <>
                      <p className="underwriting-question-text">
                        <strong>1.</strong> {row.q1}
                      </p>
                      <p className="underwriting-question-text">
                        <strong>2.</strong> {row.q2}
                      </p>
                      <div className="condition-grid">
                        {row.conditions.map((cond) => (
                          <span key={cond} className="condition-pill">
                            {cond}
                          </span>
                        ))}
                      </div>
                    </>
                  )}

                  {row.type === 'numbered-bold-two' && (
                    <>
                      <p className="underwriting-question-text">
                        <strong>1.</strong> {row.q1Parts[0]}
                        <strong>{row.q1Parts[1]}</strong>
                        {row.q1Parts[2]}
                      </p>
                      <p className="underwriting-question-text">
                        <strong>2.</strong> {row.q2Parts[0]}
                        <strong>{row.q2Parts[1]}</strong>
                        {row.q2Parts[2]}
                      </p>
                    </>
                  )}

                  <div className="gi-callout">{row.callout}</div>
                </div>

                {/* Right: Underwriting, Price & Commission */}
                <div className="select-product-details">
                  <div
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 750,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: '#64748b',
                      marginBottom: '8px',
                    }}
                  >
                    {copy.columns.details}
                  </div>
                  <div className="status-cards-stack">
                    {row.statuses.map((status) => (
                      <div
                        key={status.heading}
                        className={`status-card${status.highlight ? ' highlight' : ''}`}
                      >
                        <div className="status-heading">{status.heading}</div>
                        <ul className="status-list">
                          {status.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Navigation Buttons */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '28px',
          paddingTop: '20px',
          borderTop: '1px solid #e2e8f0',
          gap: '16px',
        }}
      >
        <Button
          variant="secondary"
          size="lg"
          onClick={onBack}
          style={{
            padding: '12px 28px',
            fontSize: '14.5px',
            fontWeight: 650,
            borderRadius: '10px',
            backgroundColor: '#ffffff',
            borderColor: '#cbd5e1',
            color: '#253851',
          }}
        >
          ← {t('common.back', isEs ? 'Atrás' : 'Back')}
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={handleContinueClick}
          disabled={!isSelectedValid}
          style={{
            backgroundColor: isSelectedValid ? '#183655' : '#94a3b8',
            borderColor: isSelectedValid ? '#183655' : '#94a3b8',
            cursor: isSelectedValid ? 'pointer' : 'not-allowed',
            padding: '12px 32px',
            fontSize: '15px',
            fontWeight: 700,
            borderRadius: '10px',
          }}
        >
          {t('common.continue', isEs ? 'Continuar →' : 'Continue →')}
        </Button>
      </div>
    </div>
  );
}
