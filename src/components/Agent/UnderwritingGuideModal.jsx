import React, { useEffect } from 'react';
import Button from '../common/Button.jsx';

const CONTENT = {
  en: {
    eyebrow: 'Memorial Express • Agent Reference',
    title: 'Insurance Underwriting Guide',
    subtitle: 'Compare Series 23, Journey, and Course health questionnaires & coverage',
    closeLabel: 'Close',
    closeAria: 'Close Insurance Underwriting Guide',
    columns: {
      plan: 'Plan / Carrier',
      questions: 'Health Questionnaire',
      details: 'Underwriting, Price & Commission',
    },
    rows: [
      {
        id: 'series-23',
        planTitle: 'Series 23',
        carrier: 'National Guardian Life',
        type: 'statement',
        statementLead: 'STATEMENT OF HEALTH (To be completed by Proposed Insured):',
        statementParts: [
          'Are you currently on oxygen, hospitalized, receiving hospice care, or residing in a nursing home, long term or residential care facility, or group home; ',
          'or',
          ' during the past two years have you been advised by a medical professional to have any surgical procedure that has not been performed; ',
          'or',
          ' have you been treated or are you being treated (including medication) by a medical professional for any of the following diseases or disorders:',
        ],
        conditions: [
          'Congestive Heart Failure',
          'Immune System Disorder',
          'Chronic Obstructive Pulmonary (lung) Disease',
          'Amputation (caused by disease)',
          'Heart Disease',
          'Cirrhosis of the Liver',
          'Emphysema',
          'Alzheimer’s/Dementia',
          'Stroke',
          'Drug or Alcohol Dependency',
          'Amyotrophic Lateral Sclerosis (Lou Gehrig’s Disease)',
          'Cancer (other than skin)',
          'Kidney failure (including dialysis)',
          'Diabetic Coma/Insulin Shock',
        ],
        callout:
          'If the client answers “Yes” to any of the above, then it’s a Guaranteed Issue (two-year waiting period).',
        statuses: [
          {
            highlight: true,
            heading: 'First Day Coverage',
            items: ['Same commission', 'Same price'],
          },
          {
            highlight: false,
            heading: 'Guaranteed Issue',
            items: ['Lower commission', 'Higher price'],
          },
        ],
      },
      {
        id: 'journey',
        planTitle: 'Journey',
        carrier: 'Wellabe',
        type: 'numbered-with-pills',
        q1: 'Is the proposed insured currently hospitalized or in a nursing home, or within the last 30 days has the proposed insured been advised by a member of the medical profession to be hospitalized or in a nursing home and refused?',
        q2: 'In the last two years, has the proposed insured been advised by a member of the medical profession to have surgical procedures not yet performed, or had, been treated for, or diagnosed with the following disorders:',
        conditions: [
          'Cancer/Tumor',
          'Diabetic Shock or Coma',
          'Immune System Disorder',
          'Alzheimer’s/Dementia, ALS, Parkinson’s',
          'Blood Disorder',
          'Liver Disease/Cirrhosis',
          'Amputation Due to Disease',
          'Heart Disease or Congestive Heart Failure',
          'Drug/Alcohol Abuse or Dependency',
          'Stroke',
          'Kidney Failure/Dialysis',
          'Lung Disease/COPD/Emphysema',
        ],
        callout:
          'If the client answers “Yes” to any of the above, then it’s a Guaranteed Issue (two-year waiting period).',
        statuses: [
          {
            highlight: true,
            heading: 'First Day Coverage',
            items: ['Same price', 'Same commission'],
          },
          {
            highlight: false,
            heading: 'Guaranteed Issue / Graded',
            items: ['Higher price', 'Lower commission'],
          },
        ],
      },
      {
        id: 'course',
        planTitle: 'Course',
        carrier: 'Wellabe',
        type: 'numbered-bold-two',
        q1Parts: [
          'Now or within the last ',
          'two',
          ' years, has the Insured been hospitalized or in a nursing home, or has the Insured been advised to be hospitalized or in a nursing home and refused?',
        ],
        q2Parts: [
          'In the last ',
          'two',
          ' years, has the Insured been diagnosed with, treated for, or prescribed medication by a healthcare provider for any of the following diseases: Cancer; Tumor; Insulin-Dependent Diabetes; Human Immunodeficiency Virus (HIV), Acquired Immune Deficiency Syndrome (AIDS), or Acquired Immune Deficiency Syndrome-Related Complex (ARC); or any Disorder of the Blood, Kidney, Lung, Brain, Heart, Circulatory System, or Liver?',
        ],
        callout:
          'If the client answers “Yes” to any of the above, then it’s a Guaranteed Issue (two-year waiting period).',
        statuses: [
          {
            highlight: true,
            heading: 'First Day Coverage',
            items: ['Same commission', 'Same price'],
          },
          {
            highlight: false,
            heading: 'Guaranteed Issue',
            items: ['Same commission', 'Same price'],
          },
        ],
      },
    ],
  },
  es: {
    eyebrow: 'Memorial Express • Referencia para Agentes',
    title: 'Guía de Suscripción de Seguros',
    subtitle: 'Compare los cuestionarios de salud y cobertura de Series 23, Journey y Course',
    closeLabel: 'Cerrar',
    closeAria: 'Cerrar Guía de Suscripción de Seguros',
    columns: {
      plan: 'Plan / Aseguradora',
      questions: 'Cuestionario de Salud',
      details: 'Suscripción, Precio y Comisión',
    },
    rows: [
      {
        id: 'series-23',
        planTitle: 'Series 23',
        carrier: 'National Guardian Life',
        type: 'statement',
        statementLead: 'DECLARACIÓN DE SALUD (A completar por el Asegurado Propuesto):',
        statementParts: [
          '¿Está usted actualmente con oxígeno, hospitalizado, recibiendo cuidados paliativos (hospicio), o residiendo en un hogar de ancianos, centro de atención residencial o a largo plazo, o hogar grupal; ',
          'o',
          ' durante los últimos dos años le ha aconsejado un profesional médico someterse a algún procedimiento quirúrgico que no se haya realizado; ',
          'o',
          ' ha sido tratado o está siendo tratado (incluyendo medicamentos) por un profesional médico por alguna de las siguientes enfermedades o trastornos:',
        ],
        conditions: [
          'Insuficiencia Cardíaca Congestiva',
          'Trastorno del Sistema Inmunológico',
          'Enfermedad Pulmonar Obstructiva Crónica (EPOC)',
          'Amputación (causada por enfermedad)',
          'Enfermedad Cardíaca',
          'Cirrosis del Hígado',
          'Enfisema',
          'Alzheimer / Demencia',
          'Derrame Cerebral (Accidente Cerebrovascular)',
          'Dependencia de Drogas o Alcohol',
          'Esclerosis Lateral Amiotrófica (Enfermedad de Lou Gehrig)',
          'Cáncer (que no sea de piel)',
          'Insuficiencia Renal (incluyendo diálisis)',
          'Coma Diabético / Shock Insulínico',
        ],
        callout:
          'Si el cliente responde “Sí” a cualquiera de las anteriores, entonces es Emisión Garantizada (período de espera de dos años).',
        statuses: [
          {
            highlight: true,
            heading: 'Cobertura Desde el Primer Día',
            items: ['Misma comisión', 'Mismo precio'],
          },
          {
            highlight: false,
            heading: 'Emisión Garantizada',
            items: ['Comisión más baja', 'Precio más alto'],
          },
        ],
      },
      {
        id: 'journey',
        planTitle: 'Journey',
        carrier: 'Wellabe',
        type: 'numbered-with-pills',
        q1: '¿Se encuentra el asegurado propuesto actualmente hospitalizado o en un hogar de ancianos, o dentro de los últimos 30 días se le ha aconsejado por un miembro de la profesión médica ser hospitalizado o ingresar en un hogar de ancianos y se negó?',
        q2: 'En los últimos dos años, ¿se le ha aconsejado al asegurado propuesto por un miembro de la profesión médica someterse a procedimientos quirúrgicos aún no realizados, o ha tenido, sido tratado por, o diagnosticado con los siguientes trastornos:',
        conditions: [
          'Cáncer / Tumor',
          'Shock o Coma Diabético',
          'Trastorno del Sistema Inmunológico',
          'Alzheimer / Demencia, ELA, Parkinson',
          'Trastorno de la Sangre',
          'Enfermedad Hepática / Cirrosis',
          'Amputación Debido a Enfermedad',
          'Enfermedad Cardíaca o Insuficiencia Cardíaca Congestiva',
          'Abuso o Dependencia de Drogas / Alcohol',
          'Derrame Cerebral (Accidente Cerebrovascular)',
          'Insuficiencia Renal / Diálisis',
          'Enfermedad Pulmonar / EPOC / Enfisema',
        ],
        callout:
          'Si el cliente responde “Sí” a cualquiera de las anteriores, entonces es Emisión Garantizada (período de espera de dos años).',
        statuses: [
          {
            highlight: true,
            heading: 'Cobertura Desde el Primer Día',
            items: ['Mismo precio', 'Misma comisión'],
          },
          {
            highlight: false,
            heading: 'Emisión Garantizada / Graduada',
            items: ['Precio más alto', 'Comisión más baja'],
          },
        ],
      },
      {
        id: 'course',
        planTitle: 'Course',
        carrier: 'Wellabe',
        type: 'numbered-bold-two',
        q1Parts: [
          'Actualmente o dentro de los últimos ',
          'dos',
          ' años, ¿ha estado el Asegurado hospitalizado o en un hogar de ancianos, o se le ha aconsejado al Asegurado ser hospitalizado o ingresar en un hogar de ancianos y se negó?',
        ],
        q2Parts: [
          'En los últimos ',
          'dos',
          ' años, ¿ha sido el Asegurado diagnosticado con, tratado por, o se le han recetado medicamentos por un proveedor de atención médica para cualquiera de las siguientes enfermedades: Cáncer; Tumor; Diabetes Insulinodependiente; Virus de la Inmunodeficiencia Humana (VIH), Síndrome de Inmunodeficiencia Adquirida (SIDA) o Complejo Relacionado con el SIDA (CRS); o cualquier Trastorno de la Sangre, Riñón, Pulmón, Cerebro, Corazón, Sistema Circulatorio o Hígado?',
        ],
        callout:
          'Si el cliente responde “Sí” a cualquiera de las anteriores, entonces es Emisión Garantizada (período de espera de dos años).',
        statuses: [
          {
            highlight: true,
            heading: 'Cobertura Desde el Primer Día',
            items: ['Misma comisión', 'Mismo precio'],
          },
          {
            highlight: false,
            heading: 'Emisión Garantizada',
            items: ['Misma comisión', 'Mismo precio'],
          },
        ],
      },
    ],
  },
};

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

  const copy = lang === 'es' ? CONTENT.es : CONTENT.en;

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
                {copy.rows.map((row) => (
                  <tr key={row.id}>
                    <td className="plan-col" data-label={copy.columns.plan}>
                      <div className={`plan-title plan-title--${row.id}`}>{row.planTitle}</div>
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
                ))}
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
