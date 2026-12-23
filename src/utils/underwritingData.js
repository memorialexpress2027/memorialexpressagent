import { NGL_LOGO_DATA_URI, WELLABE_LOGO_DATA_URI } from './carrierLogos.js';

export const VALID_PRODUCT_IDS = ['series-23', 'journey', 'course'];

export const PRODUCT_THEMES = {
  'series-23': {
    id: 'series-23',
    label: 'Series 23',
    carrier: 'National Guardian Life',
    logo: NGL_LOGO_DATA_URI,
    logoAlt: 'National Guardian Life',
    titleColor: '#003E7E',
    accentBg: '#003E7E',
    accentBorder: '#003E7E',
    bannerBg: '#003E7E',
    bannerBorder: '#002c5c',
    bannerText: '#ffffff',
    badgeBg: 'rgba(255, 255, 255, 0.18)',
    badgeBorder: 'rgba(255, 255, 255, 0.45)',
    badgeText: '#ffffff',
    selectedBg: '#eff6ff',
  },
  journey: {
    id: 'journey',
    label: 'Journey',
    carrier: 'Wellabe',
    logo: WELLABE_LOGO_DATA_URI,
    logoAlt: 'Wellabe',
    titleColor: '#14978D',
    accentBg: '#32A99E',
    accentBorder: '#32A99E',
    bannerBg: '#32A99E',
    bannerBorder: '#238279',
    bannerText: '#ffffff',
    badgeBg: 'rgba(255, 255, 255, 0.18)',
    badgeBorder: 'rgba(255, 255, 255, 0.35)',
    badgeText: '#ffffff',
    selectedBg: '#f0fdfa',
  },
  course: {
    id: 'course',
    label: 'Course',
    carrier: 'Wellabe',
    logo: WELLABE_LOGO_DATA_URI,
    logoAlt: 'Wellabe',
    titleColor: '#D97706',
    accentBg: '#EFC20C',
    accentBorder: '#EFC20C',
    bannerBg: '#EFC20C',
    bannerBorder: '#c9a106',
    bannerText: '#29230A',
    badgeBg: 'rgba(41, 35, 10, 0.12)',
    badgeBorder: 'rgba(41, 35, 10, 0.35)',
    badgeText: '#29230A',
    selectedBg: '#fefce8',
  },
};

export const DEFAULT_BANNER_THEME = {
  bannerBg: '#183655',
  bannerBorder: '#0f253b',
  bannerText: '#ffffff',
  badgeBg: 'rgba(255, 255, 255, 0.16)',
  badgeBorder: 'rgba(255, 255, 255, 0.35)',
  badgeText: '#ffffff',
};

/**
 * Determine which insurance products are available for a funeral home.
 * 1. Uses home.assignedProducts if non-empty.
 * 2. Legacy fallback: infers from customNote / program / customNote2.
 * 3. Final fallback: returns all 3 products so legacy homes never get stuck.
 */
export function getAvailableProductsForHome(home) {
  if (!home || typeof home !== 'object') {
    return [...VALID_PRODUCT_IDS];
  }

  if (Array.isArray(home.assignedProducts) && home.assignedProducts.length > 0) {
    const cleaned = Array.from(
      new Set(
        home.assignedProducts
          .map((p) => String(p || '').trim().toLowerCase())
          .filter((p) => VALID_PRODUCT_IDS.includes(p))
      )
    );
    if (cleaned.length > 0) {
      return VALID_PRODUCT_IDS.filter((id) => cleaned.includes(id));
    }
  }

  const combinedText = [home.customNote, home.program, home.customNote2]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (combinedText) {
    const inferred = [];
    if (/series[\s-]*23|\bngl\b/.test(combinedText)) inferred.push('series-23');
    if (/\bjourney\b/.test(combinedText)) inferred.push('journey');
    if (/\bcourse\b/.test(combinedText)) inferred.push('course');
    if (inferred.length > 0) {
      return inferred;
    }
  }

  return [...VALID_PRODUCT_IDS];
}

export const UNDERWRITING_CONTENT = {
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
