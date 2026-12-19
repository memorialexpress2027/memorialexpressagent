import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuote } from '../../context/QuoteContext.jsx';
import Button from '../common/Button.jsx';
import api from '../../services/api.js';
import { formatMoney, formatCatalogPrice, isEligibleCasket, getLocalizedText } from '../../utils/quoteLogic.js';
import { CasketCardSkeleton } from '../common/SkeletonLoader.jsx';
import ShimmerImage from '../common/ShimmerImage.jsx';

export default function ChooseCasket({ onBack, onContinue }) {
  const { t } = useTranslation();
  const {
    lang,
    quote,
    selectedFuneralHome,
    selectedCasket,
    selectCasket,
    updatePriceOverride,
    addToast
  } = useQuote();

  // Retrieve funeralHomeId from QuoteContext
  const funeralHomeId =
    selectedFuneralHome?._id ||
    selectedFuneralHome?.id ||
    quote.home ||
    quote.homeId ||
    '';

  // Selected Service Package from Step 3
  const selectedPackageId = String(
    quote?.selectedServiceObject?._id ||
    quote?.selectedServiceObject?.id ||
    quote?.servicePackageId ||
    quote?.service ||
    ''
  );
  const selectedPackageName = (
    quote?.selectedServiceObject?.packageName ||
    quote?.selectedServiceObject?.name ||
    quote?.serviceName ||
    quote?.service ||
    ''
  ).trim().toLowerCase();

  // Helper to extract a strict unique identifier for each casket
  const getCasketKey = (c) => {
    if (!c) return '';
    if (typeof c === 'string') return c.trim();
    return String(c._id || c.id || c.productCode || c.name || '').trim();
  };

  const [caskets, setCaskets] = useState([]);
  const [isSyncing, setIsSyncing] = useState(true);
  const [error, setError] = useState(null);
  const [localSelectedCasket, setLocalSelectedCasket] = useState(() => {
    const sel = selectedCasket || quote.selectedCasketObject;
    if (sel && typeof sel === 'object' && !Array.isArray(sel) && (sel._id || sel.id || sel.productCode || sel.name)) {
      return sel;
    }
    return null;
  });
  const [customPrices, setCustomPrices] = useState({});

  // Zoom modal state with pan & directional navigation
  const [zoomModalCasket, setZoomModalCasket] = useState(null);
  const [customZoom, setCustomZoom] = useState(1.4);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const getMaxPan = (zoom) => {
    if (zoom <= 1) return { maxX: 0, maxY: 0 };
    const maxX = Math.max(0, (zoom - 1) * 220);
    const maxY = Math.max(0, (zoom - 1) * 150);
    return { maxX, maxY };
  };

  const handlePanStep = (dx, dy) => {
    const { maxX, maxY } = getMaxPan(customZoom);
    setPanPosition((prev) => ({
      x: Math.max(-maxX, Math.min(maxX, prev.x + dx)),
      y: Math.max(-maxY, Math.min(maxY, prev.y + dy)),
    }));
  };

  const handleResetPan = () => {
    setPanPosition({ x: 0, y: 0 });
  };

  const handleResetAll = () => {
    setCustomZoom(1.0);
    setPanPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (customZoom <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - panPosition.x, y: e.clientY - panPosition.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || customZoom <= 1) return;
    const { maxX, maxY } = getMaxPan(customZoom);
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;
    setPanPosition({
      x: Math.max(-maxX, Math.min(maxX, newX)),
      y: Math.max(-maxY, Math.min(maxY, newY)),
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    if (customZoom <= 1 || !e.touches[0]) return;
    setIsDragging(true);
    setDragStart({
      x: e.touches[0].clientX - panPosition.x,
      y: e.touches[0].clientY - panPosition.y,
    });
  };

  const handleTouchMove = (e) => {
    if (!isDragging || customZoom <= 1 || !e.touches[0]) return;
    const { maxX, maxY } = getMaxPan(customZoom);
    const newX = e.touches[0].clientX - dragStart.x;
    const newY = e.touches[0].clientY - dragStart.y;
    setPanPosition({
      x: Math.max(-maxX, Math.min(maxX, newX)),
      y: Math.max(-maxY, Math.min(maxY, newY)),
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    if (e.deltaY < 0) {
      setCustomZoom((prev) => Math.min(2.5, +(prev + 0.15).toFixed(1)));
    } else {
      setCustomZoom((prev) => {
        const next = Math.max(0.8, +(prev - 0.15).toFixed(1));
        if (next <= 1) setPanPosition({ x: 0, y: 0 });
        return next;
      });
    }
  };

  // Hover states for card image zoom
  const [hoveredCardId, setHoveredCardId] = useState(null);

  // Priority sort matching the exact design reference
  const canonicalOrder = {
    'pieta — polished dark walnut': 1,
    'linsan — antique mahogany': 2,
    'linsan — medium walnut': 3,
    'glaston — medium satin': 4,
    'baron / 85 — blue': 5,
    'baron / 85 — silver': 6
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchCaskets() {
      if (!funeralHomeId) {
        if (isMounted) {
          setCaskets([]);
          setIsSyncing(false);
        }
        return;
      }

      setIsSyncing(true);
      setError(null);

      try {
        const response = await api.get(`/catalog/location/${funeralHomeId}?itemType=CASKET&type=CASKET&onlyActive=true`);
        const rawItems = Array.isArray(response.data)
          ? response.data
          : (Array.isArray(response.data?.data) ? response.data.data : []);

        const backendItems = rawItems
          .filter((item) => {
            if (!item) return false;
            const rawPrice = item?.listPrice !== null && item?.listPrice !== undefined ? item.listPrice : item?.price;
            if (rawPrice === null || rawPrice === undefined || rawPrice === '' || item?.isActive === false) return false;
            const price = Number(rawPrice);
            if (isNaN(price) || price < 0) return false;

            // Strict filtering based on assignedPackages:
            // If a casket has assignedPackages mapped to it, it MUST NOT be displayed unless one of those package IDs matches the currently selectedPackageId
            const pkgs = Array.isArray(item?.assignedPackages) ? item.assignedPackages : [];
            if (pkgs.length > 0) {
              const sKey = String(quote?.service || '').toLowerCase().trim();
              const isAssigned = pkgs.some((p) => {
                if (!p) return false;
                const pStr = String(typeof p === 'object' ? (p?._id || p?.id || '') : p).trim().toLowerCase();
                if (!pStr) return false;
                if (selectedPackageId && pStr === selectedPackageId.toLowerCase()) return true;
                if (selectedPackageName && (pStr === selectedPackageName || selectedPackageName.includes(pStr) || pStr.includes(selectedPackageName))) return true;
                if (sKey && (pStr === sKey || sKey.includes(pStr))) return true;
                return false;
              });
              if (!isAssigned) return false;
            }

            return true;
          })
          .map((item) => ({
            _id: item?._id || item?.id || '',
            id: item?._id || item?.id || '',
            name: item?.name || item?.itemName || '',
            itemName: item?.itemName || item?.name || '',
            itemName_es: item?.itemName_es || item?.name_es || '',
            name_es: item?.itemName_es || item?.name_es || '',
            category_es: item?.category_es || '',
            itemType: item?.itemType || 'CASKET',
            type: item?.type || 'Guaranteed',
            category: item?.category || item?.type || 'Guaranteed',
            listPrice: Number(item?.listPrice !== undefined && item?.listPrice !== null ? item.listPrice : (item?.price || 0)),
            price: Number(item?.listPrice !== undefined && item?.listPrice !== null ? item.listPrice : (item?.price || 0)),
            imageUrl: item?.imageUrl || item?.image || '',
            image: item?.imageUrl || item?.image || '',
            specifications: item?.specifications || item?.description || '',
            description: item?.specifications || item?.description || '',
            manufacturer: item?.manufacturer || '',
            interiorFabricAndColor: item?.interiorFabricAndColor || item?.interiorFabricColor || item?.interior || '',
            interiorFabricColor: item?.interiorFabricAndColor || item?.interiorFabricColor || item?.interior || '',
            exteriorColor: item?.exteriorColor || item?.exterior || item?.color || '',
            constructionAndType: item?.constructionAndType || item?.constructionType || item?.construction || item?.material || '',
            constructionType: item?.constructionAndType || item?.constructionType || item?.construction || item?.material || '',
            modelNumber: item?.modelNumber || item?.model || '',
            assignedPackages: Array.isArray(item?.assignedPackages) ? item.assignedPackages : [],
            assignedFuneralHomeId: item?.assignedFuneralHomeId || item?.funeralHomeId || funeralHomeId,
            funeralHomeId: item?.assignedFuneralHomeId || item?.funeralHomeId || funeralHomeId,
            home: item?.assignedFuneralHomeId || item?.funeralHomeId || funeralHomeId
          }));

        const eligible = backendItems.filter((c) =>
          isEligibleCasket(c, funeralHomeId || quote?.home, quote?.service, null, quote?.selectedServiceObject)
        );

        // Deduplicate by item ID or distinct attributes (prevents discarding distinct casket models sharing family names)
        const unique = [];
        const seen = new Set();
        for (const item of eligible) {
          const key = String(item._id || item.id || `${item.name}-${item.specifications}-${item.price}`).trim();
          if (key && !seen.has(key)) {
            seen.add(key);
            unique.push(item);
          }
        }

        // If backend returns empty array (e.g. unpriced location in DB), gracefully fallback to local db.caskets if available
        if (unique.length === 0 && Array.isArray(db?.caskets) && db.caskets.length > 0) {
          const fallbackEligible = db.caskets.filter((c) =>
            isEligibleCasket(c, funeralHomeId || quote?.home, quote?.service, db, quote?.selectedServiceObject)
          );
          if (fallbackEligible.length > 0) {
            unique.push(...fallbackEligible);
          }
        }

        // Sort: canonical favorites first, then by listPrice descending
        unique.sort((a, b) => {
          const wA = canonicalOrder[(a?.name || '').toLowerCase()] || 999;
          const wB = canonicalOrder[(b?.name || '').toLowerCase()] || 999;
          if (wA !== wB) return wA - wB;
          return (b?.listPrice || b?.price || 0) - (a?.listPrice || a?.price || 0);
        });

        if (isMounted) {
          setCaskets(unique);

          // Reconcile current selection strictly matching single unique key
          if (unique.length === 0) {
            setLocalSelectedCasket(null);
            selectCasket(null);
          } else {
            const activeSel = localSelectedCasket || selectedCasket || quote.selectedCasketObject;
            if (activeSel) {
              const currentSelKey = getCasketKey(activeSel);
              const found = unique.find(c => getCasketKey(c) === currentSelKey);
              if (found) {
                setLocalSelectedCasket(found);
              } else {
                setLocalSelectedCasket(null);
                selectCasket(null);
              }
            }
          }
        }
      } catch (err) {
        console.error('[ChooseCasket] Live fetch error:', err);
        if (isMounted) {
          const fallbackCaskets = (db?.caskets || []).filter((c) =>
            isEligibleCasket(c, funeralHomeId || quote?.home, quote?.service, db, quote?.selectedServiceObject)
          );
          if (fallbackCaskets.length > 0) {
            setCaskets(fallbackCaskets);
            setError(null);
            const activeSel = localSelectedCasket || selectedCasket || quote.selectedCasketObject;
            if (activeSel) {
              const currentSelKey = getCasketKey(activeSel);
              const found = fallbackCaskets.find(c => getCasketKey(c) === currentSelKey);
              if (found) {
                setLocalSelectedCasket(found);
              } else {
                setLocalSelectedCasket(null);
                selectCasket(null);
              }
            }
          } else {
            setCaskets([]);
            setLocalSelectedCasket(null);
            selectCasket(null);
            setError(lang === 'es' ? 'Error al cargar los ataúdes desde la base de datos.' : 'Failed to load caskets from the database.');
          }
        }
      } finally {
        if (isMounted) {
          setIsSyncing(false);
        }
      }
    }

    fetchCaskets();

    return () => {
      isMounted = false;
    };
  }, [funeralHomeId, quote.service, quote.selectedServiceObject, selectedPackageId, selectedPackageName]);

  // Safety Check in Casket Step (Step 4):
  // Check the length of the available caskets/merchandise array.
  // If the array is empty (length === 0), automatically dispatch an action to clear selectedCasket from the global state.
  // This guarantees that if "No merchandise available" is displayed, the cart is mathematically empty.
  useEffect(() => {
    if (caskets.length === 0) {
      if (selectedCasket || quote.casket || quote.selectedCasketObject || localSelectedCasket) {
        setLocalSelectedCasket(null);
        selectCasket(null);
      }
    }
  }, [caskets.length, selectedCasket, quote.casket, quote.selectedCasketObject, localSelectedCasket, selectCasket]);

  // Keep local selection state in sync if global selectedCasket is cleared externally
  useEffect(() => {
    if (!selectedCasket && !quote.casket && !quote.selectedCasketObject) {
      if (localSelectedCasket) {
        setLocalSelectedCasket(null);
      }
    }
  }, [selectedCasket, quote.casket, quote.selectedCasketObject, localSelectedCasket]);

  const handlePriceChange = (casket, val) => {
    if (casket.isFixedPrice) return;
    const casketKey = getCasketKey(casket);
    const cleanVal = val === '' ? '' : Math.max(0, Number(val) || 0);
    setCustomPrices(prev => ({ ...prev, [casketKey]: cleanVal }));
    const numVal = Math.max(0, Number(cleanVal) || 0);
    updatePriceOverride(casketKey, numVal);
    const updated = { ...casket, price: numVal, listPrice: numVal };
    // Enforce single casket selection: acts like a radio button
    setLocalSelectedCasket(updated);
    selectCasket(updated);
  };

  const handleCardClick = (casket) => {
    const casketKey = getCasketKey(casket);
    const existingOverride = customPrices[casketKey] !== undefined
      ? Number(customPrices[casketKey])
      : (quote.priceOverrides?.[casketKey] ?? casket.listPrice ?? casket.price ?? 0);
    const updated = { ...casket, price: existingOverride, listPrice: existingOverride };
    // Enforce single casket selection: acts like a radio button, strictly deselecting any previously chosen one
    setLocalSelectedCasket(updated);
    selectCasket(updated);
  };

  const handleContinue = () => {
    if (!localSelectedCasket) {
      selectCasket(null);
      onContinue();
      return;
    }

    const casketKey = getCasketKey(localSelectedCasket);
    const activePrice = customPrices[casketKey] !== undefined
      ? Number(customPrices[casketKey])
      : (quote.priceOverrides?.[casketKey] ?? localSelectedCasket.price ?? localSelectedCasket.listPrice ?? 0);
    const finalized = { ...localSelectedCasket, price: activePrice, listPrice: activePrice };
    selectCasket(finalized);
    updatePriceOverride(casketKey, activePrice);
    onContinue();
  };

  const selectedLocationName =
    selectedFuneralHome?.name ||
    quote?.homeName ||
    quote?.selectedHomeObj?.name ||
    '';

  return (
    <div>
      {/* Prominent Active Funeral Home Header */}
      <h1 className="page-title">
        {lang === 'es' ? 'Selección de Mercancía y Ataúdes' : 'Casket & Merchandise Selection'}
      </h1>
      <p className="page-subtitle">
        {lang === 'es'
          ? 'Tarjetas ampliadas de mercancía en alta resolución con especificaciones detalladas de construcción e interiores.'
          : 'Enlarged high-resolution merchandise cards with detailed construction and interior specs.'}
      </p>

      {/* Non-blocking background sync badge */}
      {isSyncing && caskets.length > 0 && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '20px',
            color: '#1d4ed8',
            fontSize: '12px',
            fontWeight: 600,
            marginBottom: '18px',
          }}
        >
          <div
            className="app-spinner"
            style={{
              width: '13px',
              height: '13px',
              borderWidth: '2px',
              borderColor: '#93c5fd',
              borderTopColor: '#1d4ed8',
            }}
          />
          <span>{lang === 'es' ? 'Sincronizando inventario de ataúdes en vivo...' : 'Syncing live casket catalog...'}</span>
        </div>
      )}

      {/* Loading Skeleton when caskets are loading */}
      {isSyncing && caskets.length === 0 && (
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', color: '#183655', fontWeight: 650, fontSize: '13.5px' }}>
            <div className="app-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
            <span>{lang === 'es' ? 'Cargando ataúdes disponibles...' : 'Loading available caskets & merchandise...'}</span>
          </div>
          <CasketCardSkeleton count={6} />
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '10px',
            padding: '16px 20px',
            color: '#991b1b',
            marginBottom: '24px',
            fontSize: '14px'
          }}
        >
          {error}
        </div>
      )}

      {/* Empty State */}
      {caskets.length === 0 && !error && !isSyncing && (
        <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
          <p style={{ fontSize: '15px' }}>
            {lang === 'es'
              ? 'No hay ataúdes disponibles para esta ubicación.'
              : 'No merchandise or caskets available for the selected location.'}
          </p>
        </div>
      )}

      {/* Caskets Grid (3 Columns on Desktop, Responsive, rendered immediately) */}
      {caskets.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '36px'
          }}
          className="casket-cards-grid"
        >
          {caskets.map((casket) => {
            const casketKey = getCasketKey(casket);
            const selectedKey = getCasketKey(localSelectedCasket);
            // Strict single selection check: matches ONLY this specific casket key (radio button behavior)
            const isSelected = Boolean(selectedKey && selectedKey === casketKey);

            const isHovered = hoveredCardId === casketKey;
            const imageUrl = casket?.imageUrl || casket?.image || '';

            // Build specsList from discrete fields if present, else fallback to specifications / description
            const discreteList = [
              casket?.constructionAndType || casket?.constructionType,
              casket?.exteriorColor,
              casket?.interiorFabricAndColor || casket?.interiorFabricColor,
              casket?.manufacturer ? `Mfg: ${casket.manufacturer}` : '',
              casket?.modelNumber ? `Model: ${casket.modelNumber}` : ''
            ].filter(Boolean);

            const specsList = discreteList.length > 0
              ? discreteList
              : (casket?.specifications || casket?.description || '')
                  .split(/[;,]/)
                  .map(s => s.trim())
                  .filter(Boolean);

            const codeText =
              casket?.productCode ||
              casket?.code ||
              (casket?._id ? String(casket._id).slice(-8) : '71006846');

            const priceVal = casket?.listPrice ?? casket?.price ?? 0;
            const currentPrice = customPrices[casketKey] !== undefined
              ? Number(customPrices[casketKey])
              : (quote.priceOverrides?.[casketKey] ?? casket?.listPrice ?? casket?.price ?? 0);

            return (
              <div
                key={casketKey}
                onClick={() => handleCardClick(casket)}
                onMouseEnter={() => setHoveredCardId(casketKey)}
                onMouseLeave={() => setHoveredCardId(null)}
                style={{
                  backgroundColor: isSelected ? '#f5f9fc' : '#ffffff',
                  border: isSelected ? '2px solid #183655' : '1.5px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '16px 18px 18px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  boxShadow: isSelected
                    ? '0 6px 18px rgba(24, 54, 85, 0.12)'
                    : isHovered
                      ? '0 6px 16px rgba(0, 0, 0, 0.08)'
                      : '0 2px 6px rgba(0, 0, 0, 0.03)',
                  transform: isHovered && !isSelected ? 'translateY(-2px)' : 'none'
                }}
              >
                {/* Radio selection indicator */}
                {isSelected ? (
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#183655',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      fontWeight: 800,
                      zIndex: 2,
                      boxShadow: '0 2px 5px rgba(24, 54, 85, 0.3)'
                    }}
                  >
                    ✓
                  </div>
                ) : (
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      border: '2px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      zIndex: 2,
                    }}
                  />
                )}

                {/* Top Section: Image & Details */}
                <div>
                  {/* Casket Image Frame */}
                  <div
                    style={{
                      width: '100%',
                      height: '190px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#ffffff',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      marginBottom: '14px',
                      position: 'relative',
                      border: '1px solid #f1f5f9'
                    }}
                  >
                    <ShimmerImage
                      src={imageUrl}
                      alt={casket.name}
                      width="100%"
                      height="100%"
                      objectFit="contain"
                      imgStyle={{
                        maxHeight: '100%',
                        maxWidth: '100%',
                        transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        transform: isHovered ? 'scale(1.08)' : 'scale(1)'
                      }}
                      fallbackText="No photo available"
                    />
                  </div>

                  {/* Casket Item Name */}
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: 700,
                      color: '#183655',
                      lineHeight: 1.35,
                      marginBottom: '8px'
                    }}
                  >
                    {getLocalizedText(casket, 'name', lang) || casket.name}
                  </div>

                  {/* Specifications as bullet points */}
                  <div style={{ marginBottom: '8px' }}>
                    {specsList.length > 0 ? (
                      <ul
                        style={{
                          margin: 0,
                          paddingLeft: '16px',
                          color: '#556579',
                          fontSize: '13px',
                          lineHeight: '1.5'
                        }}
                      >
                        {specsList.map((spec, sIdx) => (
                          <li key={sIdx} style={{ marginTop: '2px' }}>
                            {spec}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div style={{ fontSize: '13px', color: '#64748b', fontStyle: 'italic' }}>
                        Standard premium construction
                      </div>
                    )}
                  </div>

                  {/* Placeholder Item Code */}
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#94a3b8',
                      marginBottom: '14px',
                      fontWeight: 500
                    }}
                  >
                    Code: {codeText}
                  </div>
                </div>

                {/* Bottom Section: Price, Guaranteed Badge, & Zoom Button */}
                <div>
                  {/* Price Row with GUARANTEED badge and Editable Price Input when selected */}
                  <div style={{ marginBottom: '12px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        marginBottom: isSelected ? '8px' : '0'
                      }}
                    >
                      {Number(currentPrice) === 0 ? (
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 10px',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: 800,
                            letterSpacing: '0.6px',
                            backgroundColor: '#ecfdf5',
                            color: '#047857',
                            border: '1px solid #a7f3d0'
                          }}
                        >
                          INCL
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: '19px',
                            fontWeight: 800,
                            color: '#183655'
                          }}
                        >
                          {formatMoney(currentPrice)}
                        </span>
                      )}

                      <span
                        style={{
                          backgroundColor: '#eafbf1',
                          color: '#15803d',
                          fontWeight: 750,
                          fontSize: '10.5px',
                          letterSpacing: '0.6px',
                          padding: '3px 8px',
                          borderRadius: '5px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid #bbf7d0',
                          textTransform: 'uppercase'
                        }}
                      >
                        {lang === 'es' ? 'GARANTIZADO' : 'GUARANTEED'}
                      </span>
                    </div>

                    {/* Editable Price UI when casket is selected */}
                    {isSelected && (
                      <div
                        style={{
                          padding: '8px 10px',
                          backgroundColor: '#f8fafc',
                          border: casket.isFixedPrice ? '1px solid #e2e8f0' : '1.5px solid #3b82f6',
                          borderRadius: '8px',
                          marginTop: '6px'
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <label style={{ fontSize: '11px', fontWeight: 700, color: '#334155', textTransform: 'uppercase' }}>
                            {lang === 'es' ? 'Precio Cotizado ($):' : 'Quoted Price ($):'}
                          </label>
                          {casket.isFixedPrice ? (
                            <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
                              🔒 {lang === 'es' ? 'Precio Fijo' : 'Fixed Price'}
                            </span>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#2563eb', fontWeight: 600 }}>
                              ✏️ {lang === 'es' ? 'Editable' : 'Editable'}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 700, color: '#475569', fontSize: '14px' }}>$</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            readOnly={Boolean(casket.isFixedPrice)}
                            value={customPrices[casketKey] !== undefined ? customPrices[casketKey] : currentPrice}
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => {
                              if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                                e.preventDefault();
                              }
                            }}
                            onChange={(e) => handlePriceChange(casket, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '5px 8px',
                              fontSize: '14px',
                              fontWeight: 700,
                              color: casket.isFixedPrice ? '#64748b' : '#0f172a',
                              backgroundColor: casket.isFixedPrice ? '#f1f5f9' : '#ffffff',
                              border: casket.isFixedPrice ? '1px solid #cbd5e1' : '1px solid #93c5fd',
                              borderRadius: '6px',
                              cursor: casket.isFixedPrice ? 'not-allowed' : 'text'
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Zoom & Inspect Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomModalCasket(casket);
                      setCustomZoom(1.4);
                      setPanPosition({ x: 0, y: 0 });
                      setIsDragging(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      color: '#1e3a5f',
                      fontSize: '13px',
                      fontWeight: 650,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = '#e2e8f0';
                      e.currentTarget.style.borderColor = '#94a3b8';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = '#f1f5f9';
                      e.currentTarget.style.borderColor = '#cbd5e1';
                    }}
                  >
                    🔍 {lang === 'es' ? 'Ver en Detalle' : 'Zoom & Inspect'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Navigation Buttons Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '32px',
          paddingTop: '20px',
          borderTop: '1px solid #e2e8f0'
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
            color: '#253851'
          }}
        >
          ← {lang === 'es' ? 'Atrás' : 'Back'}
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={handleContinue}
          style={{
            backgroundColor: '#183655',
            borderColor: '#183655',
            padding: '12px 32px',
            fontSize: '15px',
            fontWeight: 700,
            borderRadius: '10px',
            cursor: 'pointer'
          }}
        >
          {localSelectedCasket
            ? (lang === 'es' ? 'Continuar con ataúd seleccionado →' : 'Continue with Selected Casket →')
            : (lang === 'es' ? 'Continuar sin ataúd →' : 'Continue without Casket →')}
        </Button>
      </div>

      {/* Casket Zoom Inspection Modal Dialog */}
      {zoomModalCasket && (
        <div
          className="modal-backdrop"
          onClick={() => setZoomModalCasket(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '24px 28px',
              maxWidth: '640px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
              position: 'relative'
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '18px'
              }}
            >
              <h3
                style={{
                  margin: 0,
                  color: '#183655',
                  fontSize: '19px',
                  fontWeight: 700
                }}
              >
                {getLocalizedText(zoomModalCasket, 'name', lang) || zoomModalCasket.name}
              </h3>
              <button
                type="button"
                onClick={() => setZoomModalCasket(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  lineHeight: 1,
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                ✕
              </button>
            </div>

            {/* Enlarged Casket Image Area with Interactive Pan & Directional Navigation */}
            <div
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onWheel={handleWheel}
              style={{
                position: 'relative',
                height: '330px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#ffffff',
                border: '1.5px solid #e2e8f0',
                borderRadius: '12px',
                overflow: 'hidden',
                cursor: customZoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
                userSelect: 'none',
              }}
            >
              <img
                src={zoomModalCasket.imageUrl || zoomModalCasket.image}
                alt={zoomModalCasket.name}
                draggable={false}
                style={{
                  transform: `translate(${panPosition.x}px, ${panPosition.y}px) scale(${customZoom})`,
                  transition: isDragging ? 'none' : 'transform 0.16s ease-out',
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />

              {/* Exploration Hint Overlay (Shows only when zoomed in) */}
              {customZoom > 1 && (
                <div
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    backgroundColor: 'rgba(24, 54, 85, 0.85)',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 10px',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backdropFilter: 'blur(4px)',
                    pointerEvents: 'none',
                    zIndex: 5,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  }}
                >
                  <span style={{ fontSize: '13px' }}>✥</span>
                  <span>
                    {lang === 'es'
                      ? 'Arrastra o usa las flechas para explorar'
                      : 'Drag image or use arrows to explore'}
                  </span>
                </div>
              )}

              {/* Directional Arrow Navigation Pad (Visible only when customZoom > 1) */}
              {customZoom > 1 && (
                <div
                  style={{
                    position: 'absolute',
                    right: '12px',
                    bottom: '12px',
                    backgroundColor: 'rgba(24, 54, 85, 0.90)',
                    backdropFilter: 'blur(6px)',
                    padding: '6px',
                    borderRadius: '12px',
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 30px)',
                    gridTemplateRows: 'repeat(3, 30px)',
                    gap: '3px',
                    zIndex: 10,
                  }}
                >
                  <div />
                  {/* UP ARROW */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePanStep(0, 45);
                    }}
                    title={lang === 'es' ? 'Mover hacia arriba' : 'Pan Up'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                    }}
                  >
                    ▲
                  </button>
                  <div />

                  {/* LEFT ARROW */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePanStep(45, 0);
                    }}
                    title={lang === 'es' ? 'Mover a la izquierda' : 'Pan Left'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                    }}
                  >
                    ◀
                  </button>

                  {/* CENTER RE-CENTER BUTTON */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResetPan();
                    }}
                    title={lang === 'es' ? 'Centrar imagen' : 'Center Image'}
                    style={{
                      background: 'rgba(212, 175, 55, 0.35)',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#ffd700',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                    }}
                  >
                    •
                  </button>

                  {/* RIGHT ARROW */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePanStep(-45, 0);
                    }}
                    title={lang === 'es' ? 'Mover a la derecha' : 'Pan Right'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                    }}
                  >
                    ▶
                  </button>

                  <div />
                  {/* DOWN ARROW */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePanStep(0, -45);
                    }}
                    title={lang === 'es' ? 'Mover hacia abajo' : 'Pan Down'}
                    style={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                    }}
                  >
                    ▼
                  </button>
                  <div />
                </div>
              )}
            </div>

            {/* Zoom Slider Control with Step Buttons & Reset */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginTop: '18px'
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>
                Zoom:
              </span>

              <button
                type="button"
                onClick={() => {
                  setCustomZoom((prev) => {
                    const next = Math.max(0.8, +(prev - 0.2).toFixed(1));
                    if (next <= 1) setPanPosition({ x: 0, y: 0 });
                    return next;
                  });
                }}
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  color: '#183655',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                }}
                title="Zoom Out"
              >
                −
              </button>

              <input
                type="range"
                min="0.8"
                max="2.5"
                step="0.1"
                value={customZoom}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCustomZoom(val);
                  if (val <= 1) setPanPosition({ x: 0, y: 0 });
                }}
                style={{ flex: 1, accentColor: '#183655', cursor: 'pointer' }}
              />

              <button
                type="button"
                onClick={() => {
                  setCustomZoom((prev) => Math.min(2.5, +(prev + 0.2).toFixed(1)));
                }}
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  color: '#183655',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                }}
                title="Zoom In"
              >
                +
              </button>

              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#183655',
                  width: '45px',
                  textAlign: 'right'
                }}
              >
                {Math.round(customZoom * 100)}%
              </span>

              {(customZoom !== 1 || panPosition.x !== 0 || panPosition.y !== 0) && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  style={{
                    padding: '4px 10px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    backgroundColor: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    color: '#334155',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title={lang === 'es' ? 'Restablecer zoom y posición' : 'Reset zoom and position'}
                >
                  ⟲ {lang === 'es' ? 'Reiniciar' : 'Reset'}
                </button>
              )}
            </div>

            {/* Specifications Description */}
            <div
              style={{
                marginTop: '16px',
                fontSize: '13.5px',
                color: '#475569',
                lineHeight: 1.5,
                background: '#f8fafc',
                padding: '12px 14px',
                borderRadius: '8px'
              }}
            >
              <strong style={{ color: '#183655' }}>
                {lang === 'es' ? 'Especificaciones:' : 'Specifications:'}
              </strong>{' '}
              {[
                zoomModalCasket?.constructionAndType || zoomModalCasket?.constructionType,
                zoomModalCasket?.exteriorColor,
                zoomModalCasket?.interiorFabricAndColor || zoomModalCasket?.interiorFabricColor,
                zoomModalCasket?.manufacturer ? `Mfg: ${zoomModalCasket.manufacturer}` : '',
                zoomModalCasket?.modelNumber ? `Model: ${zoomModalCasket.modelNumber}` : ''
              ].filter(Boolean).join(' • ') || zoomModalCasket?.specifications || zoomModalCasket?.description || ''}
            </div>

            {/* Modal Actions */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                marginTop: '22px'
              }}
            >
              <Button
                variant="secondary"
                onClick={() => setZoomModalCasket(null)}
                style={{
                  padding: '9px 20px',
                  fontSize: '14px',
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  color: '#334155',
                  borderColor: '#cbd5e1'
                }}
              >
                {lang === 'es' ? 'Cerrar' : 'Close'}
              </Button>

              <Button
                variant="primary"
                onClick={() => {
                  setLocalSelectedCasket(zoomModalCasket);
                  selectCasket(zoomModalCasket);
                  setZoomModalCasket(null);
                  addToast(
                    lang === 'es' ? 'Ataúd seleccionado.' : 'Casket selected.',
                    'success'
                  );
                }}
                style={{
                  padding: '9px 24px',
                  fontSize: '14px',
                  fontWeight: 700,
                  borderRadius: '8px',
                  backgroundColor: '#183655',
                  borderColor: '#183655'
                }}
              >
                {lang === 'es' ? 'Seleccionar este Ataúd' : 'Select this Casket'} (
                {formatCatalogPrice(zoomModalCasket.listPrice ?? zoomModalCasket.price ?? 0)})
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
