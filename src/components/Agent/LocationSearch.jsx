import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuote } from '../../context/QuoteContext.jsx';
import Button from '../common/Button.jsx';
import api from '../../services/api.js';
import { LOGOS } from '../../utils/logos.js';
import { formatMoney } from '../../utils/quoteLogic.js';
import { FuneralHomeCardSkeleton } from '../common/SkeletonLoader.jsx';
import ShimmerImage from '../common/ShimmerImage.jsx';
import UnderwritingGuideModal from './UnderwritingGuideModal.jsx';

// Resolve appropriate logo or image asset for each funeral home
function getHomeLogoSrc(home) {
  // 1. Prioritize actual funeral home photo from database (matches Step 2)
  if (home.imageUrl || home.image) return home.imageUrl || home.image;
  if (home.logoUrl) return home.logoUrl;

  // 2. Fallbacks for named locations if no photo is configured
  const name = (home.name || '').toLowerCase();
  const id = String(home.id || home._id || '').toLowerCase();
  if (name.includes('optima') || id.includes('optima')) return LOGOS.OPTIMA_LOGO;
  if (name.includes('western') || id.includes('western')) return LOGOS.WESTERN_LOGO;
  if (name.includes('felipe') || name.includes('bagues') || id.includes('felipe')) return LOGOS.FELIPE_LOGO;
  if (name.includes('murillo') || id.includes('murillo')) return LOGOS.MURILLO_LOGO;
  return 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=400&q=80';
}

// Compute starting "From $X.XX" base price strictly from MongoDB packages or return null
function getStartingPrice(home, dbPackages) {
  if (home.startingPrice && Number(home.startingPrice) > 0) return Number(home.startingPrice);
  if (home.minPrice && Number(home.minPrice) > 0) return Number(home.minPrice);

  if (Array.isArray(home.servicePackages) && home.servicePackages.length > 0) {
    let minTotal = Infinity;
    for (const pkg of home.servicePackages) {
      const s1 = Number(pkg.section1Price || 0);
      const s2 = Number(pkg.section2Price || 0);
      const tot = s1 + s2;
      if (tot > 0 && tot < minTotal) {
        minTotal = tot;
      }
    }
    if (minTotal < Infinity) return minTotal;
  }

  const homeId = String(home._id || home.id || '').toLowerCase();
  if (dbPackages && typeof dbPackages === 'object') {
    let minTotal = Infinity;
    for (const [key, pkg] of Object.entries(dbPackages)) {
      const [hSlug] = key.split('|');
      if (hSlug === homeId || hSlug === String(home._id).toLowerCase()) {
        const s1 = Number(pkg.section1 ?? pkg.section1Price ?? 0);
        const s2 = Number(pkg.section2 ?? pkg.section2Price ?? 0);
        const tot = s1 + s2;
        if (tot > 0 && tot < minTotal) {
          minTotal = tot;
        }
      }
    }
    if (minTotal < Infinity) return minTotal;
  }

  return null;
}

// Location text formatter (e.g., "Los Angeles · Funeral home location" or "Westminster · Branch: Westminster Branch")
function getHomeLocationLine(home, lang, searchQuery = '') {
  const q = String(searchQuery || '').trim().toLowerCase();
  const branches = home.branches || home.subLocations || [];

  if (q && Array.isArray(branches) && branches.length > 0) {
    const matchedBranch = branches.find(b =>
      (b.city || '').toLowerCase().includes(q) ||
      (b.branchName || b.name || '').toLowerCase().includes(q)
    );
    if (matchedBranch) {
      const bCity = matchedBranch.city || home.city || '';
      const bName = matchedBranch.branchName || matchedBranch.name || bCity;
      return lang === 'es'
        ? `${bCity} · Sucursal: ${bName}`
        : `${bCity} · Branch: ${bName}`;
    }
  }

  const city = home.city || (home.locations && home.locations[0]?.city) || 'Los Angeles';
  const isChapel =
    home.type === 'chapel' ||
    home.kind === 'chapel' ||
    (home.name || '').toLowerCase().includes('western') ||
    (home.locations && home.locations.length > 0 && home.locations.every((l) => l.kind === 'chapel'));

  if (lang === 'es') {
    return `${city} · ${isChapel ? 'Ubicación de capilla' : 'Ubicación de funeraria'}`;
  }
  return `${city} · ${isChapel ? 'Chapel location' : 'Funeral home location'}`;
}

export default function LocationSearch({ onContinue }) {
  const {
    lang,
    quote,
    setQuote,
    selectHome,
    selectedFuneralHome,
    funeralHomes,
    isLoadingHomes,
    fetchFuneralHomes,
    db,
    dbError,
    addToast
  } = useQuote();

  const [searchFilter, setSearchFilter] = useState('City');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isUnderwritingOpen, setIsUnderwritingOpen] = useState(false);
  const [localSelectedId, setLocalSelectedId] = useState(
    selectedFuneralHome?._id || selectedFuneralHome?.id || quote.home || ''
  );

  // Nearby US ZIP code radius search state (15 miles)
  const NEARBY_RADIUS_MILES = 15;
  const [nearbyResults, setNearbyResults] = useState(null);
  const [nearbyMeta, setNearbyMeta] = useState(null);
  const [isSearchingNearby, setIsSearchingNearby] = useState(false);
  const [nearbyError, setNearbyError] = useState(null);
  const nearbyRequestIdRef = useRef(0);

  const isZipRadiusFilter = searchFilter === 'ZIP code' || searchFilter === 'Within 15 miles';

  const extractFiveDigitZip = (value) => {
    const match = String(value || '').trim().match(/^(\d{5})(?:-\d{4})?$/);
    return match ? match[1] : '';
  };

  const fetchNearbyHomes = useCallback(async (zip5) => {
    const reqId = ++nearbyRequestIdRef.current;
    setIsSearchingNearby(true);
    setNearbyError(null);
    try {
      const response = await api.get('/funeral-homes/nearby', {
        params: { zip: zip5, radius: NEARBY_RADIUS_MILES }
      });
      if (reqId !== nearbyRequestIdRef.current) return;

      const data = response.data || {};
      const results = Array.isArray(data)
        ? data
        : (Array.isArray(data.results) ? data.results : []);
      const validZip = Array.isArray(data) ? true : data.validZip !== false;

      setNearbyResults(results);
      setNearbyMeta({
        zip: data.zip || zip5,
        validZip,
        radius: Number(data.radius) || NEARBY_RADIUS_MILES,
        city: data.city || '',
        state: data.state || ''
      });
    } catch (err) {
      if (reqId !== nearbyRequestIdRef.current) return;
      console.error('[LocationSearch] Nearby ZIP search failed:', err);
      setNearbyResults(null);
      setNearbyMeta(null);
      setNearbyError(
        lang === 'es'
          ? 'No se pudo completar la búsqueda por código postal. Intente nuevamente.'
          : 'Unable to complete ZIP code distance search. Please try again.'
      );
    } finally {
      if (reqId === nearbyRequestIdRef.current) {
        setIsSearchingNearby(false);
      }
    }
  }, [lang]);

  // Trigger debounced nearby API search when a 5-digit US ZIP is entered under ZIP code or Within 15 miles
  useEffect(() => {
    const zip5 = extractFiveDigitZip(searchQuery);
    if (!isZipRadiusFilter || !zip5) {
      nearbyRequestIdRef.current += 1;
      setNearbyResults(null);
      setNearbyMeta(null);
      setNearbyError(null);
      setIsSearchingNearby(false);
      return;
    }

    const timer = setTimeout(() => {
      fetchNearbyHomes(zip5);
    }, 250);

    return () => clearTimeout(timer);
  }, [isZipRadiusFilter, searchQuery, fetchNearbyHomes]);

  const allHomes = useMemo(() => {
    if (Array.isArray(funeralHomes) && funeralHomes.length > 0) return funeralHomes;
    if (Array.isArray(db?.homes) && db.homes.length > 0) return db.homes;
    return [];
  }, [funeralHomes, db?.homes]);

  // Keep local selection in sync with quote.home
  useEffect(() => {
    if (quote.home) {
      setLocalSelectedId(quote.home);
    }
  }, [quote.home]);

  // Handle Search Trigger
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      addToast(
        lang === 'es' ? 'Por favor ingrese un término de búsqueda.' : 'Please enter a search query.',
        'info'
      );
      setHasSearched(false);
      return;
    }
    setHasSearched(true);

    if (isZipRadiusFilter) {
      const zip5 = extractFiveDigitZip(q);
      if (zip5) {
        fetchNearbyHomes(zip5);
      } else if (searchFilter === 'Within 15 miles') {
        addToast(
          lang === 'es'
            ? 'Por favor ingrese un código postal válido de 5 dígitos.'
            : 'Please enter a valid 5-digit US ZIP code.',
          'info'
        );
      }
    }
  };

  // Filtered results based on criteria
  const filteredHomes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      // If not explicitly searched yet, show all available homes
      return allHomes;
    }

    if (isZipRadiusFilter && nearbyResults !== null) {
      return nearbyResults;
    }

    return allHomes.filter(home => {
      const chapels = home.chapels || home.locations || [];
      const branches = home.branches || home.subLocations || [];
      const homeCity = (home.city || '').toLowerCase();
      const homeZip = String(home.zipCode || home.zip || '').toLowerCase();
      const homeCounty = (home.county || '').toLowerCase();
      const homeName = (home.name || '').toLowerCase();
      const homeAddress = (home.streetAddress || home.address || '').toLowerCase();

      if (searchFilter === 'City') {
        const matchesMain = homeCity.includes(q);
        const matchesChapels = chapels.some(c => (c.city || '').toLowerCase().includes(q));
        const matchesBranches = branches.some(b => (b.city || '').toLowerCase().includes(q));
        return matchesMain || matchesChapels || matchesBranches;
      }

      if (searchFilter === 'ZIP code') {
        const matchesMain = homeZip.includes(q);
        const matchesChapels = chapels.some(c => String(c.zip || '').toLowerCase().includes(q));
        const matchesBranches = branches.some(b => String(b.zipCode || b.zip || '').toLowerCase().includes(q));
        return matchesMain || matchesChapels || matchesBranches;
      }

      if (searchFilter === 'County' || searchFilter === 'Country') {
        const matchesMain = homeCounty.includes(q);
        const matchesChapels = chapels.some(c => (c.county || '').toLowerCase().includes(q));
        const matchesBranches = branches.some(b => (b.county || '').toLowerCase().includes(q));
        const generalMatch = ['los angeles', 'san bernardino', 'orange', 'san diego', 'riverside', 'california', 'ca', 'usa', 'united states']
          .some(term => term.includes(q) && (homeCounty.includes(term) || homeCity.includes(term)));
        return matchesMain || matchesChapels || matchesBranches || generalMatch;
      }

      if (searchFilter === 'Within 15 miles') {
        const matchesZip = homeZip.includes(q) || chapels.some(c => String(c.zip || '').toLowerCase().includes(q)) || branches.some(b => String(b.zipCode || b.zip || '').toLowerCase().includes(q));
        const matchesCity = homeCity.includes(q) || chapels.some(c => (c.city || '').toLowerCase().includes(q)) || branches.some(b => (b.city || '').toLowerCase().includes(q));
        const matchesAddr = homeAddress.includes(q) || branches.some(b => (b.streetAddress || b.address || '').toLowerCase().includes(q));
        return matchesZip || matchesCity || matchesAddr;
      }

      if (searchFilter === 'Funeral home name') {
        const matchesBranchName = branches.some(b => (b.branchName || b.name || '').toLowerCase().includes(q));
        return homeName.includes(q) || matchesBranchName;
      }

      const matchesChapels = chapels.some(c => (c.city || '').toLowerCase().includes(q) || (c.name || '').toLowerCase().includes(q));
      const matchesBranches = branches.some(b => (b.city || '').toLowerCase().includes(q) || (b.branchName || b.name || '').toLowerCase().includes(q));
      return homeName.includes(q) || homeCity.includes(q) || matchesChapels || matchesBranches;
    });
  }, [allHomes, searchQuery, searchFilter, isZipRadiusFilter, nearbyResults]);

  const handleSelectHome = (home) => {
    const homeId = home._id || home.id;
    setLocalSelectedId(homeId);
    selectHome(home);
  };

  const handleContinueClick = () => {
    if (!isContinueEnabled) return;
    if (searchQuery.trim()) {
      setQuote?.(prev => ({
        ...prev,
        searchCity: searchQuery.trim(),
        location: searchQuery.trim()
      }));
    }
    if (onContinue) {
      onContinue();
    }
  };

  const { t } = useTranslation();
  const isContinueEnabled = Boolean(localSelectedId);

  return (
    <div>
      <div className="location-header-row">
        <div className="location-header-copy">
          <h1 className="page-title">
            {t('location.title', lang === 'es' ? 'Seleccione la Funeraria' : 'Select a Funeral Home')}
          </h1>
          <p className="page-subtitle">
            {t('location.subtitle', lang === 'es'
              ? 'Busque por ciudad, condado o código postal para encontrar funerarias asociadas.'
              : 'Search by city, ZIP, or county to view associated funeral homes and packages.')}
          </p>
        </div>

        <button
          type="button"
          className="underwriting-guide-btn noprint"
          onClick={() => setIsUnderwritingOpen(true)}
          aria-haspopup="dialog"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
            <line x1="9" y1="12" x2="15" y2="12" />
            <line x1="9" y1="16" x2="13" y2="16" />
          </svg>
          <span>{lang === 'es' ? 'Guía de Suscripción' : 'Underwriting Guide'}</span>
        </button>
      </div>

      {/* Search Header Row */}
      <form
        onSubmit={handleSearch}
        style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '26px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {/* Criteria Dropdown */}
        <div style={{ width: '220px', minWidth: '190px' }}>
          <select
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="form-select"
            style={{
              height: '46px',
              padding: '0 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              fontSize: '14.5px',
              fontWeight: 500,
              color: '#253851',
              width: '100%',
              cursor: 'pointer',
            }}
          >
            <option value="City">{lang === 'es' ? 'Ciudad' : 'City'}</option>
            <option value="ZIP code">{lang === 'es' ? 'Código postal' : 'ZIP code'}</option>
            <option value="County">{lang === 'es' ? 'Condado' : 'County'}</option>
            <option value="Within 15 miles">{lang === 'es' ? 'En un radio de 15 millas' : 'Within 15 miles'}</option>
            <option value="Funeral home name">{lang === 'es' ? 'Nombre de la funeraria' : 'Funeral home name'}</option>
          </select>
        </div>

        {/* Text Input */}
        <div style={{ flex: 1, minWidth: '220px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              searchFilter === 'City'
                ? (lang === 'es' ? 'ej. Los Angeles, Ontario, Van Nuys...' : 'e.g. Los Angeles, Ontario, Van Nuys...')
                : searchFilter === 'ZIP code'
                ? (lang === 'es' ? 'Ingrese código postal de 5 dígitos...' : 'Enter 5-digit ZIP code...')
                : searchFilter === 'County'
                ? (lang === 'es' ? 'ej. Los Angeles, San Diego, San Bernardino...' : 'e.g. Los Angeles, San Diego, San Bernardino...')
                : searchFilter === 'Within 15 miles'
                ? (lang === 'es' ? 'Ingrese código postal de 5 dígitos...' : 'Enter 5-digit ZIP code...')
                : (lang === 'es' ? 'ej. Optima, Western, Felipe Bagues...' : 'e.g. Optima, Western, Felipe Bagues...')
            }
            className="form-input"
            style={{
              height: '46px',
              padding: '0 16px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              fontSize: '14.5px',
              width: '100%',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Search Button */}
        <div>
          <Button
            variant="primary"
            type="submit"
            style={{
              height: '46px',
              padding: '0 28px',
              fontWeight: 700,
              backgroundColor: '#183655',
              borderColor: '#183655',
              borderRadius: '10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            {t('common.search', 'Search')}
          </Button>
        </div>
      </form>

      {/* Loading Skeleton State when directory is loading */}
      {isLoadingHomes && allHomes.length === 0 && (
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', color: '#183655', fontWeight: 650, fontSize: '13.5px' }}>
            <div className="app-spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
            <span>{lang === 'es' ? 'Cargando directorio de funerarias...' : 'Loading funeral homes directory...'}</span>
          </div>
          <FuneralHomeCardSkeleton count={6} />
        </div>
      )}

      {/* Non-blocking Background Syncing Notice (only active when background sync is actually running) */}
      {isLoadingHomes && allHomes.length > 0 && (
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
            marginBottom: '16px',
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
          <span>{lang === 'es' ? 'Sincronizando directorio en vivo...' : 'Syncing live funeral homes directory...'}</span>
        </div>
      )}

      {/* Nearby ZIP Radius Search Indicator */}
      {isSearchingNearby && (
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
            fontSize: '12.5px',
            fontWeight: 600,
            marginBottom: '16px',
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
          <span>
            {lang === 'es'
              ? `Buscando funerarias dentro de ${NEARBY_RADIUS_MILES} millas...`
              : `Searching funeral homes within ${NEARBY_RADIUS_MILES} miles...`}
          </span>
        </div>
      )}

      {/* Nearby ZIP Radius Search Summary Banner */}
      {!isSearchingNearby && isZipRadiusFilter && nearbyMeta?.validZip && filteredHomes.length > 0 && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '20px',
            color: '#15803d',
            fontSize: '12.5px',
            fontWeight: 650,
            marginBottom: '16px',
          }}
        >
          <span>📍</span>
          <span>
            {lang === 'es'
              ? `Mostrando ${filteredHomes.length} funeraria${filteredHomes.length === 1 ? '' : 's'} dentro de ${nearbyMeta.radius} millas de ${nearbyMeta.zip}${nearbyMeta.city ? ` (${nearbyMeta.city}, ${nearbyMeta.state})` : ''}`
              : `Showing ${filteredHomes.length} funeral home${filteredHomes.length === 1 ? '' : 's'} within ${nearbyMeta.radius} miles of ZIP ${nearbyMeta.zip}${nearbyMeta.city ? ` (${nearbyMeta.city}, ${nearbyMeta.state})` : ''}`}
          </span>
        </div>
      )}

      {/* Nearby Search Error Notice */}
      {nearbyError && !isSearchingNearby && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '10px',
            padding: '10px 14px',
            color: '#991b1b',
            fontSize: '13px',
            fontWeight: 600,
            marginBottom: '16px',
          }}
        >
          ⚠️ {nearbyError}
        </div>
      )}

      {/* Results Grid */}
      {filteredHomes.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: '16px',
            marginBottom: '36px',
          }}
        >
          {filteredHomes.map((home) => {
            const homeId = home._id || home.id;
            const isSelected = localSelectedId === homeId;
            const logoSrc = getHomeLogoSrc(home);
            const fromPrice = getStartingPrice(home, db?.packages);
            const locationLine = getHomeLocationLine(home, lang, searchQuery);
            const noteText = home.customNote || home.program || '';
            const noteColor = home.noteColor || '#008000';
            const noteText2 = home.customNote2 || '';
            const noteColor2 = home.noteColor2 || '#ea580c';
            const hasDistance =
              home.distanceMiles !== undefined &&
              home.distanceMiles !== null &&
              !isNaN(Number(home.distanceMiles));
            const distanceVal = hasDistance ? Number(home.distanceMiles) : null;

            return (
              <div
                key={homeId}
                onClick={() => handleSelectHome(home)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '16px 18px',
                  borderRadius: '14px',
                  backgroundColor: isSelected ? '#f1f6fb' : '#ffffff',
                  border: isSelected ? '2px solid #183655' : '1.5px solid #d5dde5',
                  boxShadow: isSelected
                    ? '0 6px 18px rgba(24, 54, 85, 0.12)'
                    : '0 2px 6px rgba(24, 54, 85, 0.04)',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: '140px',
                }}
                onMouseOver={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = '#92a8c3';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = '#d5dde5';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }
                }}
              >
                {/* Top Row: Logo on Left + Details on Right */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  {/* Funeral Home Logo */}
                  <div
                    style={{
                      width: '88px',
                      height: '70px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      padding: '2px',
                    }}
                  >
                    <ShimmerImage
                      src={logoSrc}
                      alt={home.name}
                      width="100%"
                      height="100%"
                      objectFit="cover"
                      fallbackSrc="https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=400&q=80"
                    />
                  </div>

                  {/* Header info: Name, Colored Note, Location */}
                  <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <strong
                        style={{
                          fontSize: '15.5px',
                          fontWeight: 700,
                          color: '#183655',
                          lineHeight: 1.25,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {home.name}
                      </strong>

                      {isSelected && (
                        <span
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            backgroundColor: '#183655',
                            color: '#ffffff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 800,
                            flexShrink: 0,
                            marginTop: '1px',
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </div>

                    {/* Colored Note(s) directly under Name */}
                    {(noteText || noteText2) && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '4px 8px',
                          marginTop: '2px',
                          lineHeight: 1.3,
                        }}
                      >
                        {noteText && (
                          <span
                            style={{
                              color: noteColor,
                              fontWeight: 700,
                              fontSize: '13.5px',
                              letterSpacing: '0.01em',
                            }}
                          >
                            {noteText}
                          </span>
                        )}
                        {noteText && noteText2 && (
                          <span
                            aria-hidden="true"
                            style={{
                              color: '#94a3b8',
                              fontWeight: 700,
                              fontSize: '13px',
                            }}
                          >
                            ·
                          </span>
                        )}
                        {noteText2 && (
                          <span
                            style={{
                              color: noteColor2,
                              fontWeight: 700,
                              fontSize: '13.5px',
                              letterSpacing: '0.01em',
                            }}
                          >
                            {noteText2}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Location line under the note */}
                    <div
                      style={{
                        fontSize: '13px',
                        color: '#67788e',
                        marginTop: '3px',
                        lineHeight: 1.3,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {locationLine}
                    </div>

                    {/* Distance badge when matched by ZIP radius search */}
                    {hasDistance && (
                      <div style={{ marginTop: '6px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            backgroundColor: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe',
                            borderRadius: '12px',
                            padding: '2px 9px',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            letterSpacing: '0.01em',
                          }}
                        >
                          📍{' '}
                          {lang === 'es'
                            ? `${distanceVal} ${distanceVal === 1 ? 'milla' : 'millas'}`
                            : `${distanceVal} ${distanceVal === 1 ? 'mile' : 'miles'} away`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Base Price Row */}
                <div
                  style={{
                    fontSize: '13px',
                    color: '#67788e',
                    marginTop: '10px',
                    textAlign: 'left',
                  }}
                >
                  {fromPrice && Number(fromPrice) > 0
                    ? (lang === 'es'
                        ? `Desde ${formatMoney(fromPrice)} · antes de mercancía y cargos`
                        : `From ${formatMoney(fromPrice)} · before merchandise and fees`)
                    : (lang === 'es'
                        ? 'Precios configurados por paquete funerario'
                        : 'Pricing configured per service package')}
                </div>
              </div>
            );
          })}
        </div>
      ) : !isSearchingNearby ? (
        <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>🔍</div>
          <div style={{ fontSize: '17px', fontWeight: 700, color: '#183655', marginBottom: '6px' }}>
            {lang === 'es' ? 'No se encontraron funerarias' : 'No funeral homes found'}
          </div>
          <div style={{ fontSize: '13.5px', color: '#67788e', maxWidth: '460px', margin: '0 auto', lineHeight: 1.5 }}>
            {isZipRadiusFilter && nearbyMeta
              ? nearbyMeta.validZip === false
                ? (lang === 'es'
                    ? `El código postal "${nearbyMeta.zip}" no se reconoció como un código postal válido de EE. UU. Verifique e intente nuevamente.`
                    : `ZIP code "${nearbyMeta.zip}" was not recognized as a valid US ZIP code. Please check the ZIP and try again.`)
                : (lang === 'es'
                    ? `No se encontraron funerarias dentro de ${nearbyMeta.radius || NEARBY_RADIUS_MILES} millas del código postal ${nearbyMeta.zip}.`
                    : `No funeral homes found within ${nearbyMeta.radius || NEARBY_RADIUS_MILES} miles of ZIP ${nearbyMeta.zip}.`)
              : (lang === 'es'
                  ? `No se encontraron resultados para "${searchQuery}" bajo ${searchFilter}. Intente con otro término.`
                  : `No funeral homes match "${searchQuery}" under ${searchFilter}. Please try another location or term.`)}
          </div>
        </div>
      ) : null}

      {/* Bottom Navigation Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          marginTop: '28px',
          paddingTop: '20px',
          borderTop: '1px solid #e2e8f0',
        }}
      >
        <Button
          variant="primary"
          size="lg"
          onClick={handleContinueClick}
          disabled={!isContinueEnabled}
          style={{
            backgroundColor: '#183655',
            borderColor: '#183655',
            padding: '12px 32px',
            fontSize: '15px',
            fontWeight: 700,
            borderRadius: '10px',
            opacity: isContinueEnabled ? 1 : 0.45,
            cursor: isContinueEnabled ? 'pointer' : 'not-allowed',
          }}
        >
          {t('common.continue', 'Continue →')}
        </Button>
      </div>

      <UnderwritingGuideModal
        isOpen={isUnderwritingOpen}
        onClose={() => setIsUnderwritingOpen(false)}
        lang={lang}
      />
    </div>
  );
}
