import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuote } from '../../context/QuoteContext.jsx';
import Button from '../common/Button.jsx';
import ShimmerImage from '../common/ShimmerImage.jsx';

const FALLBACK_FACILITY_PHOTO =
  'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=800&q=80';

function InlineLocationGallery({
  photos = [],
  altPrefix = '',
  accentColor = '#16a34a',
  lang = 'en',
  frameless = false,
}) {
  const cleanPhotos = Array.isArray(photos) ? photos.filter(Boolean) : [];
  const photosKey = cleanPhotos.join('|');
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    setPhotoIdx(0);
  }, [photosKey]);

  if (cleanPhotos.length === 0) return null;

  const safeIdx = photoIdx < cleanPhotos.length ? photoIdx : 0;
  const activeUrl = cleanPhotos[safeIdx];
  const hasMultiple = cleanPhotos.length > 1;

  const stopBubble = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handlePrev = (e) => {
    stopBubble(e);
    setPhotoIdx((prev) => (prev - 1 + cleanPhotos.length) % cleanPhotos.length);
  };

  const handleNext = (e) => {
    stopBubble(e);
    setPhotoIdx((prev) => (prev + 1) % cleanPhotos.length);
  };

  const handleThumbClick = (e, idx) => {
    stopBubble(e);
    setPhotoIdx(idx);
  };

  return (
    <div
      onClick={stopBubble}
      style={{
        marginTop: frameless ? 0 : '12px',
        paddingTop: frameless ? 0 : '12px',
        borderTop: frameless
          ? 'none'
          : `1px solid ${accentColor === '#16a34a' ? '#bbf7d0' : '#bae6fd'}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        cursor: 'default',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '260px',
          maxHeight: '280px',
          borderRadius: '10px',
          overflow: 'hidden',
          backgroundColor: '#e2e8f0',
          border: '1px solid #cbd5e1',
          position: 'relative',
          boxShadow: '0 3px 10px rgba(15, 23, 42, 0.08)',
        }}
      >
        <ShimmerImage
          key={activeUrl}
          src={activeUrl}
          alt={`${altPrefix || 'Location'} photo ${safeIdx + 1}`}
          width="100%"
          height="100%"
          objectFit="cover"
          fallbackSrc={FALLBACK_FACILITY_PHOTO}
        />

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={lang === 'es' ? 'Foto anterior' : 'Previous photo'}
              style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.45)',
                backgroundColor: 'rgba(15, 23, 42, 0.62)',
                color: '#ffffff',
                fontSize: '19px',
                fontWeight: 700,
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 2,
                backdropFilter: 'blur(3px)',
              }}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={lang === 'es' ? 'Siguiente foto' : 'Next photo'}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.45)',
                backgroundColor: 'rgba(15, 23, 42, 0.62)',
                color: '#ffffff',
                fontSize: '19px',
                fontWeight: 700,
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 2,
                backdropFilter: 'blur(3px)',
              }}
            >
              ›
            </button>
            <div
              style={{
                position: 'absolute',
                right: '10px',
                bottom: '10px',
                backgroundColor: 'rgba(15, 23, 42, 0.74)',
                color: '#ffffff',
                padding: '3px 9px',
                borderRadius: '999px',
                fontSize: '11.5px',
                fontWeight: 700,
                letterSpacing: '0.03em',
                zIndex: 2,
                backdropFilter: 'blur(3px)',
              }}
            >
              {safeIdx + 1} / {cleanPhotos.length}
            </div>
          </>
        )}
      </div>

      {hasMultiple && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '2px',
          }}
        >
          {cleanPhotos.map((thumbUrl, tIdx) => {
            const isCurrent = tIdx === safeIdx;
            return (
              <button
                key={`${thumbUrl}-${tIdx}`}
                type="button"
                onClick={(e) => handleThumbClick(e, tIdx)}
                aria-label={`${altPrefix || 'Location'} thumbnail ${tIdx + 1}`}
                style={{
                  width: '58px',
                  height: '42px',
                  padding: 0,
                  borderRadius: '6px',
                  overflow: 'hidden',
                  border: isCurrent ? `2.5px solid ${accentColor}` : '1.5px solid #cbd5e1',
                  opacity: isCurrent ? 1 : 0.72,
                  cursor: 'pointer',
                  flexShrink: 0,
                  backgroundColor: '#e2e8f0',
                  boxShadow: isCurrent ? '0 2px 6px rgba(15, 23, 42, 0.18)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <img
                  src={thumbUrl}
                  alt={`${altPrefix || 'Location'} thumbnail ${tIdx + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ConfirmHome({ onBack, onContinue }) {
  const { t } = useTranslation();
  const {
    lang,
    selectedFuneralHome,
    quote,
    calculation,
    selectedChapel,
    selectChapel,
    selectedBranch,
    selectBranch,
    addToast
  } = useQuote();

  const [validationError, setValidationError] = useState('');

  const home = selectedFuneralHome || calculation?.homeObj || quote?.selectedHomeObj || null;

  if (!home) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
        <p>{lang === 'es' ? 'No se ha seleccionado una funeraria. Regrese al Paso 1.' : 'No funeral home selected. Please return to Step 1.'}</p>
        <Button variant="secondary" onClick={onBack}>
          ← {t('common.back', 'Back to Search')}
        </Button>
      </div>
    );
  }

  const rawChapels = home.chapels || home.locations || [];
  const availableChapels = rawChapels.length > 0
    ? rawChapels.map((ch, idx) => ({
        id: ch._id || ch.id || `chapel-${idx}`,
        name: ch.name || `${ch.city || 'Branch'} Chapel${ch.zip ? ` (${ch.zip})` : ''}`,
        city: ch.city || home.city || '',
        zip: ch.zip || '',
        surcharge: Number(ch.surcharge) || 0,
        photos: Array.isArray(ch.photos) ? ch.photos.filter(Boolean) : [],
      }))
    : [
        {
          id: 'main-chapel',
          name: `${home.name} - Main Facility Chapel`,
          city: home.city || '',
          zip: home.zipCode || home.zip || '',
          surcharge: 0,
          photos: [],
        }
      ];

  const currentSelectedChapel = selectedChapel || quote?.selectedChapel || null;
  const branches = Array.isArray(home.branches) ? home.branches : [];
  const currentSelectedBranch = selectedBranch || quote?.selectedBranch || null;

  // Determine if Main Location is active (default to true if neither branch nor chapel is chosen)
  const [isMainSelected, setIsMainSelected] = useState(() => {
    if (selectedBranch || quote?.selectedBranch) return false;
    if (selectedChapel || quote?.selectedChapel) return false;
    const searchCity = (quote?.searchCity || quote?.location || '').trim().toLowerCase();
    if (searchCity && branches.length > 0) {
      const matchingBranch = branches.find(b => (b.city || '').toLowerCase().includes(searchCity));
      if (matchingBranch) return false;
    }
    return true;
  });

  // Mutually exclusive safety on mount: clean any stale conflicting state or pre-select searched branch
  useEffect(() => {
    if (currentSelectedBranch && currentSelectedChapel) {
      selectChapel(null);
      setIsMainSelected(false);
    } else if (!currentSelectedBranch && !currentSelectedChapel) {
      const searchCity = (quote?.searchCity || quote?.location || '').trim().toLowerCase();
      if (searchCity && branches.length > 0) {
        const matchingBranch = branches.find(b => (b.city || '').toLowerCase().includes(searchCity));
        if (matchingBranch) {
          selectBranch(matchingBranch);
          setIsMainSelected(false);
        }
      }
    }
  }, []);

  const handleSelectMainLocation = () => {
    setValidationError('');
    setIsMainSelected(true);
    selectBranch(null);
    selectChapel(null);
  };

  const handleSelectBranch = (b) => {
    setValidationError('');
    setIsMainSelected(false);
    selectBranch(b);
    selectChapel(null); // Mutually exclusive: strictly clear chapel
  };

  const handleSelectChapel = (ch) => {
    setValidationError('');
    setIsMainSelected(false);
    selectChapel(ch);
    selectBranch(null); // Mutually exclusive: strictly clear branch
  };

  const isChapelSelected = (ch) => {
    if (!currentSelectedChapel) return false;
    if (currentSelectedChapel.id && ch.id && currentSelectedChapel.id === ch.id) return true;
    if (currentSelectedChapel.name && ch.name && currentSelectedChapel.name === ch.name) return true;
    return (
      currentSelectedChapel.city === ch.city &&
      (currentSelectedChapel.zip || '') === (ch.zip || '') &&
      (Number(currentSelectedChapel.surcharge) || 0) === (Number(ch.surcharge) || 0)
    );
  };

  const isMainLocationActive = Boolean(isMainSelected && !currentSelectedBranch && !currentSelectedChapel);

  const isBranchActive = (b) => {
    if (isMainLocationActive || currentSelectedChapel || !currentSelectedBranch) return false;
    return (
      (currentSelectedBranch._id && b._id && String(currentSelectedBranch._id) === String(b._id)) ||
      (currentSelectedBranch.branchName === b.branchName && currentSelectedBranch.streetAddress === b.streetAddress)
    );
  };

  const isChapelActive = (ch) => {
    if (isMainLocationActive || currentSelectedBranch || !currentSelectedChapel) return false;
    return isChapelSelected(ch);
  };

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const homeIdentityKey = String(home._id || home.id || home.name || '');

  // Reset top hero gallery index only when switching to a different main funeral home
  useEffect(() => {
    setActivePhotoIndex(0);
  }, [homeIdentityKey]);

  // Validation: require either Main Location, ONE Branch, OR ONE Chapel (never a combination)
  const hasMain = Boolean(isMainLocationActive);
  const hasBranch = Boolean(!isMainLocationActive && currentSelectedBranch && !currentSelectedChapel);
  const hasChapel = Boolean(!isMainLocationActive && currentSelectedChapel && !currentSelectedBranch);

  const selectionCount = (hasMain ? 1 : 0) + (hasBranch ? 1 : 0) + (hasChapel ? 1 : 0);
  const isSelectionValid = selectionCount === 1;

  const handleContinue = () => {
    if (!isSelectionValid) {
      const msg = selectionCount === 0
        ? (lang === 'es'
            ? 'Por favor seleccione la Sede Principal, una Sucursal o una Capilla antes de continuar.'
            : 'Please select either the Main Location, ONE Branch, or ONE Chapel before proceeding.')
        : (lang === 'es'
            ? 'Solo puede seleccionar una opción: la Sede Principal, una Sucursal o una Capilla.'
            : 'You may only select ONE option: Main Location, ONE Branch, or ONE Chapel.');
      setValidationError(msg);
      if (addToast) addToast(msg, 'error');
      return;
    }
    setValidationError('');
    if (onContinue) {
      onContinue();
    }
  };

  const locationsCount = rawChapels.length > 0 ? rawChapels.length : 1;
  const taxRate =
    home.taxRate !== undefined && home.taxRate !== null && !isNaN(Number(home.taxRate))
      ? Number(home.taxRate)
      : (quote?.taxRate !== undefined && quote?.taxRate !== null && !isNaN(Number(quote.taxRate))
          ? Number(quote.taxRate)
          : 11);

  // Top hero photo container always stays locked to the main funeral home's own photos
  const mainHomePhotos = (() => {
    if (Array.isArray(home.photos) && home.photos.filter(Boolean).length > 0) {
      return home.photos.filter(Boolean);
    }
    const single = home.imageUrl || home.image;
    return single ? [single] : [];
  })();

  // Single-location funeral home (no extra branches and no extra associated chapels beyond main facility)
  // with additional facility photos: keep top logo fixed on mainHomePhotos[0] and show facility photos below it.
  const isSingleLocationHome =
    branches.length === 0 &&
    (rawChapels.length === 0 ||
      (rawChapels.length === 1 &&
        !(Array.isArray(rawChapels[0]?.photos) && rawChapels[0].photos.filter(Boolean).length > 0)));
  const isSingleHomeWithGallery = isSingleLocationHome && mainHomePhotos.length > 1;
  const singleHomeGalleryPhotos = isSingleHomeWithGallery ? mainHomePhotos.slice(1) : [];

  const heroPhotos = mainHomePhotos.length > 0 ? mainHomePhotos : [FALLBACK_FACILITY_PHOTO];
  const safePhotoIndex = activePhotoIndex < heroPhotos.length ? activePhotoIndex : 0;
  const imageUrl = isSingleHomeWithGallery
    ? mainHomePhotos[0]
    : (heroPhotos[safePhotoIndex] || FALLBACK_FACILITY_PHOTO);
  const showTopHeroSlider = !isSingleHomeWithGallery && mainHomePhotos.length > 1;

  const handlePrevPhoto = () => {
    setActivePhotoIndex((prev) => (prev - 1 + heroPhotos.length) % heroPhotos.length);
  };

  const handleNextPhoto = () => {
    setActivePhotoIndex((prev) => (prev + 1) % heroPhotos.length);
  };

  const addressText = [
    home.streetAddress || home.address,
    home.city,
    home.county ? `${home.county} County` : '',
    home.zipCode || home.zip
  ]
    .filter(Boolean)
    .join(', ');

  const shortAddress = `${home.city || 'Los Angeles'}, ${home.county || 'Los Angeles'} ${home.zipCode || home.zip || '90011'}`;

  return (
    <div>
      <h1 className="page-title">
        {lang === 'es' ? 'Confirmar Funeraria' : 'Confirm Funeral Home'}
      </h1>
      <p className="page-subtitle">
        {lang === 'es'
          ? 'Revise la funeraria seleccionada y la información de la sucursal de servicio.'
          : 'Review the selected funeral home and service branch information.'}
      </p>

      {/* Main Confirmation Card (matches user screenshot design) */}
      <div
        style={{
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: 'clamp(20px, 3vw, 28px)',
          marginBottom: '32px',
          boxShadow: '0 2px 8px rgba(24, 54, 85, 0.04)',
        }}
      >
        {/* Funeral Home Image & Name Header */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            marginBottom: '22px',
          }}
        >
          {/* Main Facility Photo Hero (always shows main funeral home photo/logo intact) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div
              style={{
                width: '100%',
                height: '220px',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#e2e8f0',
                border: '1px solid #dbe2ea',
                position: 'relative',
                boxShadow: '0 4px 12px rgba(24, 54, 85, 0.08)',
              }}
            >
              <ShimmerImage
                key={imageUrl}
                src={imageUrl}
                alt={home.name}
                width="100%"
                height="100%"
                objectFit="cover"
                fallbackSrc={FALLBACK_FACILITY_PHOTO}
              />

              {(home.customNote || home.program || home.customNote2) && (
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'flex-end',
                    gap: '6px',
                    maxWidth: 'calc(100% - 24px)',
                    zIndex: 2,
                  }}
                >
                  {(home.customNote || home.program) && (
                    <div
                      style={{
                        backgroundColor: home.noteColor || '#008000',
                        color: '#ffffff',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                      }}
                    >
                      • {home.customNote || home.program}
                    </div>
                  )}
                  {home.customNote2 && (
                    <div
                      style={{
                        backgroundColor: home.noteColor2 || '#ea580c',
                        color: '#ffffff',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                      }}
                    >
                      • {home.customNote2}
                    </div>
                  )}
                </div>
              )}

              {showTopHeroSlider && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    aria-label={lang === 'es' ? 'Foto anterior' : 'Previous photo'}
                    style={{
                      position: 'absolute',
                      left: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      border: '1px solid rgba(255,255,255,0.45)',
                      backgroundColor: 'rgba(15, 23, 42, 0.58)',
                      color: '#ffffff',
                      fontSize: '20px',
                      fontWeight: 700,
                      lineHeight: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 2,
                      backdropFilter: 'blur(3px)',
                    }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    aria-label={lang === 'es' ? 'Siguiente foto' : 'Next photo'}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      border: '1px solid rgba(255,255,255,0.45)',
                      backgroundColor: 'rgba(15, 23, 42, 0.58)',
                      color: '#ffffff',
                      fontSize: '20px',
                      fontWeight: 700,
                      lineHeight: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 2,
                      backdropFilter: 'blur(3px)',
                    }}
                  >
                    ›
                  </button>
                  <div
                    style={{
                      position: 'absolute',
                      right: '12px',
                      bottom: '10px',
                      backgroundColor: 'rgba(15, 23, 42, 0.72)',
                      color: '#ffffff',
                      padding: '3px 9px',
                      borderRadius: '999px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      letterSpacing: '0.03em',
                      zIndex: 2,
                      backdropFilter: 'blur(3px)',
                    }}
                  >
                    {safePhotoIndex + 1} / {heroPhotos.length}
                  </div>
                </>
              )}
            </div>

            {showTopHeroSlider && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  overflowX: 'auto',
                  paddingBottom: '2px',
                }}
              >
                {heroPhotos.map((photoUrl, pIdx) => {
                  const isActiveThumb = pIdx === safePhotoIndex;
                  return (
                    <button
                      key={`${photoUrl}-${pIdx}`}
                      type="button"
                      onClick={() => setActivePhotoIndex(pIdx)}
                      aria-label={`View photo ${pIdx + 1}`}
                      style={{
                        width: '62px',
                        height: '46px',
                        padding: 0,
                        borderRadius: '7px',
                        overflow: 'hidden',
                        border: isActiveThumb ? '2.5px solid #183655' : '1.5px solid #cbd5e1',
                        opacity: isActiveThumb ? 1 : 0.72,
                        cursor: 'pointer',
                        flexShrink: 0,
                        backgroundColor: '#e2e8f0',
                        boxShadow: isActiveThumb ? '0 2px 6px rgba(24, 54, 85, 0.22)' : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <img
                        src={photoUrl}
                        alt={`Thumbnail ${pIdx + 1}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Single-Location Facility Photo Gallery (shown below fixed top logo, shifting info down) */}
          {isSingleHomeWithGallery && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1.5px solid #bae6fd',
                borderRadius: '12px',
                padding: '14px 16px',
                boxShadow: '0 2px 8px rgba(2, 132, 199, 0.08)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                }}
              >
                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#0369a1',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  📷 {lang === 'es' ? 'Fotos de la Instalación' : 'Facility Photos'}
                </span>
                <span
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 650,
                    color: '#64748b',
                  }}
                >
                  {singleHomeGalleryPhotos.length}{' '}
                  {lang === 'es'
                    ? (singleHomeGalleryPhotos.length === 1 ? 'foto' : 'fotos')
                    : (singleHomeGalleryPhotos.length === 1 ? 'photo' : 'photos')}
                </span>
              </div>
              <InlineLocationGallery
                photos={singleHomeGalleryPhotos}
                altPrefix={home.name}
                accentColor="#0284c7"
                lang={lang}
                frameless
              />
            </div>
          )}

          <div>
            <h2
              style={{
                margin: '0 0 8px 0',
                color: '#183655',
                fontSize: '24px',
                fontWeight: 750,
                letterSpacing: '-0.02em',
                lineHeight: 1.25,
              }}
            >
              {home.name}
            </h2>

            <div
              style={{
                fontSize: '14.5px',
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 500,
              }}
            >
              <span style={{ fontSize: '16px' }}>📍</span>
              <span>{shortAddress}</span>
            </div>
          </div>
        </div>

        {/* 2 White Stat Blocks (Exact match to screenshot) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '16px',
            marginTop: '8px',
          }}
        >
          {/* Block 1: Locations / Chapels */}
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px 20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#8da0b3',
                fontWeight: 750,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              {lang === 'es' ? 'Ubicaciones / Capillas' : 'LOCATIONS / CHAPELS'}
            </div>
            <div
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#183655',
                lineHeight: 1.1,
              }}
            >
              {locationsCount} {lang === 'es' ? (locationsCount === 1 ? 'ubicación' : 'ubicaciones') : (locationsCount === 1 ? 'location' : 'locations')}
            </div>
          </div>

          {/* Block 2: Local Sales Tax */}
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '16px 20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#8da0b3',
                fontWeight: 750,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: '6px',
              }}
            >
              {lang === 'es' ? 'Impuesto Sobre Ventas Local' : 'LOCAL SALES TAX'}
            </div>
            <div
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#183655',
                lineHeight: 1.1,
              }}
            >
              {taxRate}%
            </div>
          </div>
        </div>

        {/* Sub-Locations / Branches Selection (Main Location + any defined Branches) */}
        <div style={{ marginTop: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}
          >
            <div
              style={{
                fontSize: '13px',
                fontWeight: 700,
                color: '#1e293b',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{branches.length > 0 ? (lang === 'es' ? '🏢 Seleccionar Sucursal / Sub-Ubicación:' : '🏢 Select Service Branch / Sub-Location:') : (lang === 'es' ? '🏢 Ubicación Principal:' : '🏢 Main Location:')}</span>
            </div>
            {isMainLocationActive && (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                ✓ {home.name} ({lang === 'es' ? 'Sede Principal' : 'Main Office'})
              </span>
            )}
            {hasBranch && currentSelectedBranch && (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                ✓ {currentSelectedBranch.branchName}
              </span>
            )}
          </div>

          <div
            role="radiogroup"
            aria-label="Branches and Main Location"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '12px',
            }}
          >
            {/* Option 1: Main Location */}
            <label
              onClick={handleSelectMainLocation}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '14px 16px',
                backgroundColor: isMainLocationActive ? '#f0f9ff' : '#ffffff',
                border: isMainLocationActive ? '2px solid #0284c7' : '1px solid #cbd5e1',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease-in-out',
                boxShadow: isMainLocationActive ? '0 2px 8px rgba(2, 132, 199, 0.15)' : '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <input
                type="radio"
                name="serviceLocationChoice"
                checked={isMainLocationActive}
                onChange={handleSelectMainLocation}
                style={{
                  marginTop: '3px',
                  cursor: 'pointer',
                  width: '18px',
                  height: '18px',
                  accentColor: '#0284c7',
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: isMainLocationActive ? '#0369a1' : '#1e293b',
                    marginBottom: '3px',
                    lineHeight: 1.3,
                  }}
                >
                  {home.name} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>({lang === 'es' ? 'Sede Principal' : 'Main Office'})</span>
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  📍 {home.streetAddress || home.address || home.city}
                </div>
                {home.phone && (
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                    📞 {home.phone}
                  </div>
                )}
              </div>
            </label>

            {/* Option 2..N: Defined Branches */}
            {branches.map((b, bIdx) => {
              const isSelected = isBranchActive(b);
              const branchPhotos = Array.isArray(b.photos) ? b.photos.filter(Boolean) : [];
              const shouldExpandBranch = isSelected && branchPhotos.length > 0;
              return (
                <div
                  key={bIdx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '14px 16px',
                    backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                    border: isSelected ? '2px solid #0284c7' : '1px solid #cbd5e1',
                    borderRadius: '12px',
                    transition: 'all 0.15s ease-in-out',
                    boxShadow: isSelected ? '0 2px 8px rgba(2, 132, 199, 0.15)' : '0 1px 3px rgba(0,0,0,0.02)',
                    gridColumn: shouldExpandBranch ? '1 / -1' : undefined,
                  }}
                >
                  <label
                    onClick={() => handleSelectBranch(b)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      cursor: 'pointer',
                      width: '100%',
                    }}
                  >
                    <input
                      type="radio"
                      name="serviceLocationChoice"
                      checked={isSelected}
                      onChange={() => handleSelectBranch(b)}
                      style={{
                        marginTop: '3px',
                        cursor: 'pointer',
                        width: '18px',
                        height: '18px',
                        accentColor: '#0284c7',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginBottom: '3px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '14px',
                            fontWeight: 700,
                            color: isSelected ? '#0369a1' : '#1e293b',
                            lineHeight: 1.3,
                          }}
                        >
                          {b.branchName}
                        </div>
                        {!isSelected && branchPhotos.length > 0 && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              backgroundColor: '#f0f9ff',
                              color: '#0369a1',
                              border: '1px solid #bae6fd',
                              borderRadius: '999px',
                              padding: '1px 8px',
                              fontSize: '11px',
                              fontWeight: 650,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            📷 {branchPhotos.length}{' '}
                            {lang === 'es'
                              ? (branchPhotos.length === 1 ? 'foto' : 'fotos')
                              : (branchPhotos.length === 1 ? 'photo' : 'photos')}
                          </span>
                        )}
                      </div>
                      {(b.streetAddress || b.city || b.zipCode) && (
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          📍 {[b.streetAddress, b.city, b.zipCode].filter(Boolean).join(', ')}
                          {b.county ? ` (${b.county})` : ''}
                        </div>
                      )}
                      {b.phone && (
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          📞 {b.phone}
                        </div>
                      )}
                      {b.briefNote && (
                        <div style={{ fontSize: '11.5px', color: '#0369a1', fontStyle: 'italic', marginTop: '2px' }}>
                          📝 {b.briefNote}
                        </div>
                      )}
                    </div>
                  </label>
                  {shouldExpandBranch && (
                    <InlineLocationGallery
                      photos={branchPhotos}
                      altPrefix={b.branchName || b.city || home.name}
                      accentColor="#0284c7"
                      lang={lang}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Associated Chapels & Facilities - Selectable Radio Group */}
        <div style={{ marginTop: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}
          >
            <div
              style={{
                fontSize: '13px',
                fontWeight: 700,
                color: '#1e293b',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{lang === 'es' ? 'Seleccionar Capilla / Sucursal de Servicio:' : 'Select Chapel / Service Branch:'}</span>
            </div>
            {hasChapel && currentSelectedChapel && (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                ✓ {currentSelectedChapel.name || (lang === 'es' ? 'Capilla seleccionada' : 'Chapel selected')}
              </span>
            )}
          </div>

          <div
            role="radiogroup"
            aria-label="Associated Chapels"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '12px',
            }}
          >
            {availableChapels.map((chapel, idx) => {
              const selected = isChapelActive(chapel);
              const chapelPhotos = Array.isArray(chapel.photos) ? chapel.photos.filter(Boolean) : [];
              const shouldExpandChapel = selected && chapelPhotos.length > 0;
              return (
                <div
                  key={chapel.id || idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '14px 16px',
                    backgroundColor: selected ? '#f0fdf4' : '#ffffff',
                    border: selected ? '2px solid #16a34a' : '1px solid #cbd5e1',
                    borderRadius: '12px',
                    transition: 'all 0.15s ease-in-out',
                    boxShadow: selected ? '0 2px 8px rgba(22, 163, 74, 0.15)' : '0 1px 3px rgba(0,0,0,0.02)',
                    gridColumn: shouldExpandChapel ? '1 / -1' : undefined,
                  }}
                >
                  <label
                    onClick={() => handleSelectChapel(chapel)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      cursor: 'pointer',
                      width: '100%',
                    }}
                  >
                    <input
                      type="radio"
                      name="serviceLocationChoice"
                      checked={selected}
                      onChange={() => handleSelectChapel(chapel)}
                      style={{
                        marginTop: '3px',
                        cursor: 'pointer',
                        width: '18px',
                        height: '18px',
                        accentColor: '#16a34a',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginBottom: '3px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '14px',
                            fontWeight: 700,
                            color: selected ? '#14532d' : '#1e293b',
                            lineHeight: 1.3,
                          }}
                        >
                          {chapel.name}
                        </div>
                        {!selected && chapelPhotos.length > 0 && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              backgroundColor: '#f0fdf4',
                              color: '#15803d',
                              border: '1px solid #bbf7d0',
                              borderRadius: '999px',
                              padding: '1px 8px',
                              fontSize: '11px',
                              fontWeight: 650,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            📷 {chapelPhotos.length}{' '}
                            {lang === 'es'
                              ? (chapelPhotos.length === 1 ? 'foto' : 'fotos')
                              : (chapelPhotos.length === 1 ? 'photo' : 'photos')}
                          </span>
                        )}
                      </div>
                      {(chapel.city || chapel.zip) && (
                        <div
                          style={{
                            fontSize: '12px',
                            color: '#64748b',
                            marginBottom: '6px',
                          }}
                        >
                          📍 {chapel.city} {chapel.zip ? `(${chapel.zip})` : ''}
                        </div>
                      )}
                      <div>
                        {chapel.surcharge > 0 ? (
                          <span
                            style={{
                              display: 'inline-block',
                              backgroundColor: '#fef2f2',
                              color: '#b91c1c',
                              border: '1px solid #fecaca',
                              borderRadius: '6px',
                              padding: '2px 8px',
                              fontSize: '11.5px',
                              fontWeight: 700,
                            }}
                          >
                            +${chapel.surcharge.toLocaleString()} {lang === 'es' ? 'Recargo' : 'Surcharge'}
                          </span>
                        ) : (
                          <span
                            style={{
                              display: 'inline-block',
                              backgroundColor: '#f1f5f9',
                              color: '#475569',
                              border: '1px solid #e2e8f0',
                              borderRadius: '6px',
                              padding: '2px 8px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                            }}
                          >
                            {lang === 'es' ? 'Sin recargo adicional' : 'Standard Location ($0 Surcharge)'}
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                  {shouldExpandChapel && (
                    <InlineLocationGallery
                      photos={chapelPhotos}
                      altPrefix={chapel.name || chapel.city || home.name}
                      accentColor="#16a34a"
                      lang={lang}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {validationError && (
            <div
              style={{
                marginTop: '12px',
                padding: '10px 14px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fca5a5',
                borderRadius: '8px',
                color: '#b91c1c',
                fontSize: '13px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>⚠️</span>
              <span>{validationError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Buttons Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '28px',
          paddingTop: '20px',
          borderTop: '1px solid #e2e8f0',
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
          ← {t('common.back', 'Back')}
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={handleContinue}
          disabled={!isSelectionValid}
          style={{
            backgroundColor: isSelectionValid ? '#183655' : '#94a3b8',
            borderColor: isSelectionValid ? '#183655' : '#94a3b8',
            cursor: isSelectionValid ? 'pointer' : 'not-allowed',
            padding: '12px 32px',
            fontSize: '15px',
            fontWeight: 700,
            borderRadius: '10px',
          }}
        >
          {t('common.continue', 'Continue →')}
        </Button>
      </div>
    </div>
  );
}
