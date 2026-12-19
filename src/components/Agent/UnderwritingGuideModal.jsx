import React, { useEffect } from 'react';
import Button from '../common/Button.jsx';
import { UNDERWRITING_CONTENT, PRODUCT_THEMES } from '../../utils/underwritingData.js';

export default function UnderwritingGuideModal({ isOpen, onClose, lang }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copy = lang === 'es' ? UNDERWRITING_CONTENT.es : UNDERWRITING_CONTENT.en;

  return (
    <div
      className="underwriting-modal-backdrop noprint"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="underwriting-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="underwriting-guide-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navy-to-Gold Accent Strip */}
        <div className="underwriting-modal-accent" />

        {/* Fixed Modal Header */}
        <div className="underwriting-modal-header">
          <div className="underwriting-modal-header-text">
            <div className="underwriting-modal-eyebrow">{copy.eyebrow}</div>
            <h2 id="underwriting-guide-modal-title" className="underwriting-modal-title">
              {copy.title}
            </h2>
            <p className="underwriting-modal-subtitle">{copy.subtitle}</p>
          </div>

          <button
            type="button"
            className="underwriting-modal-close-btn"
            onClick={onClose}
            aria-label={copy.closeAria}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="underwriting-modal-body">
          <div className="underwriting-table-wrapper">
            <table className="underwriting-table">
              <thead>
                <tr>
                  <th className="plan-col">{copy.columns.plan}</th>
                  <th className="questions-col">{copy.columns.questions}</th>
                  <th className="details-col">{copy.columns.details}</th>
                </tr>
              </thead>
              <tbody>
                {copy.rows.map((row) => {
                  const theme = PRODUCT_THEMES[row.id];
                  return (
                    <tr key={row.id}>
                      <td className="plan-col" data-label={copy.columns.plan}>
                        <div className={`plan-title plan-title--${row.id}`}>{row.planTitle}</div>
                        {theme?.logo && (
                          <img
                            src={theme.logo}
                            alt={theme.logoAlt}
                            className="carrier-logo-img"
                          />
                        )}
                        <span className="carrier-badge">{row.carrier}</span>
                      </td>

                      <td className="questions-col" data-label={copy.columns.questions}>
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
                      </td>

                      <td className="details-col" data-label={copy.columns.details}>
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fixed Modal Footer */}
        <div className="underwriting-modal-footer">
          <Button
            variant="primary"
            onClick={onClose}
            style={{
              backgroundColor: '#183655',
              borderColor: '#183655',
              padding: '10px 26px',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: 650,
            }}
          >
            {copy.closeLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
