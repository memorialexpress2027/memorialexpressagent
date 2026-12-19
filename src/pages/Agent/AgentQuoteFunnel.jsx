import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuote } from '../../context/QuoteContext.jsx';
import ProgressBar from '../../components/Agent/ProgressBar.jsx';
import MerchandiseCard from '../../components/Agent/MerchandiseCard.jsx';
import LocationSearch from '../../components/Agent/LocationSearch.jsx';
import ConfirmHome from '../../components/Agent/ConfirmHome.jsx';
import SelectProduct from '../../components/Agent/SelectProduct.jsx';
import SelectService from '../../components/Agent/SelectService.jsx';
import ChooseCasket from '../../components/Agent/ChooseCasket.jsx';
import AddonsOptions from '../../components/Agent/AddonsOptions.jsx';
import QuoteSummary from '../../components/Agent/QuoteSummary.jsx';
import LegalDocuments from '../../components/Agent/LegalDocuments.jsx';
import Button from '../../components/common/Button.jsx';
import InputField from '../../components/common/InputField.jsx';
import SelectDropdown from '../../components/common/SelectDropdown.jsx';
import { PRODUCT_THEMES, DEFAULT_BANNER_THEME } from '../../utils/underwritingData.js';
import {
  SERVICES,
  formatMoney,
  formatCatalogPrice,
  isShipOut,
  isCasketNeeded
} from '../../utils/quoteLogic.js';

export default function AgentQuoteFunnel() {
  const { t } = useTranslation();
  const {
    lang,
    step,
    setStep,
    quote,
    setQuote,
    db,
    dbError,
    calculation,
    selectHome,
    selectedFuneralHome,
    selectedChapel,
    setService,
    selectCasket,
    toggleAddon,
    updateQuantity,
    addToast,
    fetchFuneralHomes,
    reloadCatalog,
    resetQuote
  } = useQuote();

  const [zoomedCasket, setZoomedCasket] = useState(null);
  const [customZoom, setCustomZoom] = useState(1);

  const stepNames = [
    t('steps.location_home', lang === 'es' ? 'Ubicación y Funeraria' : 'Location & Home'),
    t('steps.verify_home', lang === 'es' ? 'Verificar Funeraria' : 'Verify Home'),
    t('steps.select_product', lang === 'es' ? 'Seleccionar Producto' : 'Select Product'),
    t('steps.select_service', lang === 'es' ? 'Seleccionar Servicio' : 'Select Service'),
    t('steps.choose_casket', lang === 'es' ? 'Elegir Ataúd' : 'Choose Casket'),
    t('steps.addons_options', lang === 'es' ? 'Opciones y Extras' : 'Add-ons & Options'),
    t('steps.quote_summary', lang === 'es' ? 'Resumen de Cotización' : 'Quote Summary'),
    t('steps.legal_documents', lang === 'es' ? 'Documentos Legales' : 'Legal Documents')
  ];

  // Navigation handlers
  const canContinue = () => {
    if (step === 0) return Boolean(quote.home);
    if (step === 1) return Boolean(quote.home);
    if (step === 2) return Boolean(quote.selectedProduct);
    if (step === 3) return Boolean(quote.service);
    return true;
  };

  const handleNext = () => {
    if (step === 7) {
      return;
    }
    if (!canContinue()) {
      addToast(
        lang === 'es' ? 'Por favor complete la selección requerida antes de continuar.' : 'Please make a selection to continue.',
        'error'
      );
      return;
    }

    setStep(Math.min(7, step + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStep(Math.max(0, step - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepClick = (target) => {
    const svc = quote.selectedServiceObject || quote.service;
    const needsCasket = isCasketNeeded(svc, quote.selectedServiceObject);
    if (target === 4 && !needsCasket) {
      // Direct Cremation / packages without caskets skip Step 5 (index 4: Choose Casket)
      selectCasket?.(null);
      setStep(5);
      return;
    }
    setStep(target);
  };

  if (dbError && (!db || !db.homes || db.homes.length === 0)) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', maxWidth: '480px', margin: '40px auto' }}>
        <div style={{ fontSize: '36px', marginBottom: '12px' }}>⚠️</div>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
          {lang === 'es' ? 'Error al cargar datos' : 'Unable to Load Data'}
        </h3>
        <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
          {dbError}
        </p>
        <button
          type="button"
          onClick={() => {
            fetchFuneralHomes?.();
            reloadCatalog?.();
          }}
          style={{
            backgroundColor: '#183655',
            color: '#ffffff',
            border: 'none',
            padding: '10px 24px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 650,
            cursor: 'pointer'
          }}
        >
          {lang === 'es' ? 'Reintentar' : 'Retry'}
        </button>
      </div>
    );
  }

  if (!calculation) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
        <div style={{
          width: 36,
          height: 36,
          border: '3px solid #e2e8f0',
          borderTopColor: '#183655',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 16px'
        }} />
        <span>{lang === 'es' ? 'Cargando cotizador funerario...' : 'Loading agent funeral quoter...'}</span>
      </div>
    );
  }

  const activeHomeName =
    selectedFuneralHome?.name ||
    quote?.homeName ||
    quote?.selectedHomeObj?.name ||
    calculation?.homeObj?.name ||
    '';

  const activeProductTheme = quote?.selectedProduct
    ? PRODUCT_THEMES[quote.selectedProduct] || null
    : null;
  const bannerTheme = activeProductTheme || DEFAULT_BANNER_THEME;

  return (
    <div>
      <ProgressBar
        currentStep={step}
        totalSteps={8}
        steps={stepNames}
        onStepClick={handleStepClick}
      />

      <div className="main-card">
        {/* Centralized Dynamic Product-Colored Banner (Steps 4–8 / indices 3–7) */}
        {step >= 3 && activeHomeName && (
          <div
            className="currently-quoting-banner noprint"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              backgroundColor: bannerTheme.bannerBg,
              border: `1.5px solid ${bannerTheme.bannerBorder}`,
              color: bannerTheme.bannerText,
              borderRadius: '10px',
              padding: '9px 16px',
              marginBottom: '18px',
              boxShadow: '0 3px 10px rgba(15, 23, 42, 0.12)',
            }}
          >
            {activeProductTheme && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  backgroundColor: bannerTheme.badgeBg,
                  border: `1px solid ${bannerTheme.badgeBorder}`,
                  color: bannerTheme.badgeText,
                  fontSize: '12px',
                  fontWeight: 800,
                  letterSpacing: '0.03em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}
              >
                {activeProductTheme.label}
              </span>
            )}
            <span style={{ fontSize: '16px', lineHeight: 1 }} aria-hidden="true">🏛️</span>
            <h3
              style={{
                margin: 0,
                fontSize: '15.5px',
                fontWeight: 750,
                color: bannerTheme.bannerText,
                letterSpacing: '-0.15px',
              }}
            >
              {lang === 'es' ? 'Cotizando Actualmente para: ' : 'Currently Quoting for: '}
              <span style={{ fontWeight: 850, textDecoration: 'underline' }}>{activeHomeName}</span>
            </h3>
          </div>
        )}

        {/* STEP 0: LOCATION & FUNERAL HOME SEARCH */}
        {step === 0 && (
          <LocationSearch onContinue={() => setStep(1)} />
        )}

        {/* STEP 1: VERIFY SELECTED HOME */}
        {step === 1 && (
          <ConfirmHome
            onBack={() => setStep(0)}
            onContinue={() => {
              setStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* STEP 2: SELECT INSURANCE PRODUCT */}
        {step === 2 && (
          <SelectProduct
            onBack={() => {
              setStep(1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onContinue={() => {
              setStep(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* STEP 3: SELECT SERVICE */}
        {step === 3 && (
          <SelectService
            onBack={() => {
              setStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onContinue={(chosenService) => {
              const svc = chosenService || quote.selectedServiceObject || quote.service;
              const needsCasket = isCasketNeeded(svc, chosenService || quote.selectedServiceObject);
              if (!needsCasket) {
                // If package explicitly skips casket selection (e.g. Direct Cremation), force selectedCasket to null
                selectCasket?.(null);
                setStep(5);
              } else {
                setStep(4);
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* STEP 4: CHOOSE CASKET */}
        {step === 4 && (
          <ChooseCasket
            onBack={() => {
              setStep(3);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onContinue={() => {
              setStep(5);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* STEP 5: ADD-ONS & CASH ADVANCES (Step 6 of 8) */}
        {step === 5 && (
          <AddonsOptions
            onBack={() => {
              const svc = quote.selectedServiceObject || quote.service;
              const needsCasket = isCasketNeeded(svc, quote.selectedServiceObject);
              if (!needsCasket) {
                setStep(3);
              } else {
                setStep(4);
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onContinue={() => {
              setStep(6);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* STEP 6: FSA QUOTE SUMMARY (Step 7 of 8) */}
        {step === 6 && (
          <QuoteSummary
            onBack={handleBack}
            onContinue={() => {
              setStep(7);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* STEP 7: LEGAL DOCUMENTS & RELEASE FORMS (Step 8 of 8) */}
        {step === 7 && (
          <LegalDocuments
            onBack={() => {
              setStep(6);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onContinue={() => {
              resetQuote?.();
              setStep(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>

      {/* CASKET ZOOM INSPECTION MODAL */}
      {zoomedCasket && (
        <div className="modal-backdrop" onClick={() => setZoomedCasket(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, color: '#183655', fontSize: 19 }}>
                {zoomedCasket.name}
              </h3>
              <button
                type="button"
                onClick={() => setZoomedCasket(null)}
                style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div style={{
              height: 320,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              overflow: 'hidden'
            }}>
              <img
                src={zoomedCasket.image}
                alt={zoomedCasket.name}
                style={{
                  transform: `scale(${customZoom})`,
                  transition: 'transform 0.15s ease',
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain'
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 18 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Zoom:</span>
              <input
                type="range"
                min="0.8"
                max="2.5"
                step="0.1"
                value={customZoom}
                onChange={(e) => setCustomZoom(Number(e.target.value))}
                style={{ flex: 1 }}
              />
              <span style={{ fontSize: 13, fontWeight: 700, width: 45 }}>
                {Math.round(customZoom * 100)}%
              </span>
            </div>

            <div style={{ marginTop: 18, fontSize: 13.5, color: '#475569', lineHeight: 1.5 }}>
              <strong>{lang === 'es' ? 'Especificaciones:' : 'Specifications:'}</strong> {zoomedCasket.description}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <Button variant="default" onClick={() => setZoomedCasket(null)}>
                {lang === 'es' ? 'Cerrar' : 'Close'}
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  selectCasket(zoomedCasket.id);
                  setZoomedCasket(null);
                  addToast(lang === 'es' ? 'Ataúd seleccionado.' : 'Casket selected.', 'success');
                }}
              >
                {lang === 'es' ? 'Seleccionar este Ataúd' : 'Select this Casket'} ({formatCatalogPrice(zoomedCasket.price)})
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
