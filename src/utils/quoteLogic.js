import {
  SERVICES,
  CASKET_TYPES,
  CREM_TYPES,
  defaultAddons,
  CATALOG_CASKETS
} from './legacyData.js';
import { TRANSLATIONS } from './translationsData.js';

export {
  SERVICES,
  CASKET_TYPES,
  CREM_TYPES,
  defaultAddons,
  CATALOG_CASKETS
};

// Cash formatting
export function formatMoney(amount) {
  if (typeof amount === 'string') {
    const trimmed = amount.trim();
    const cleaned = trimmed.replace(/[\$,]/g, '');
    if (isNaN(Number(cleaned)) || cleaned === '') {
      if (trimmed.toLowerCase() === 'incl' || trimmed.toLowerCase() === 'included') {
        return '$ incl';
      }
      return trimmed.startsWith('$') ? trimmed : `$ ${trimmed}`;
    }
  }
  const num = Number(amount) || 0;
  return '$' + num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
}

export const formatCurrency = formatMoney;

// Catalog item (merchandise & add-ons) formatting: displays "Incl" only when explicitly included
export function formatCatalogPrice(amount, isIncluded = false) {
  if (isIncluded) {
    return 'Incl';
  }
  if (typeof amount === 'string') {
    const trimmed = amount.trim().toLowerCase();
    if (trimmed === 'incl' || trimmed === 'included') {
      return 'Incl';
    }
  }
  return formatMoney(amount);
}

// Translation helper
const sortedTranslations = [...(TRANSLATIONS || [])].sort((a, b) => b[0].length - a[0].length);

export function t(text, lang = 'en', directEs = null) {
  if (lang !== 'es') return text;
  if (directEs) return directEs;
  if (!text || typeof text !== 'string') return text;

  let result = text;
  for (const [en, es] of sortedTranslations) {
    if (result.includes(en)) {
      result = result.split(en).join(es);
    }
  }
  return result;
}

// Database-level Dynamic Content Localization helper (English / Spanish)
export function getLocalizedText(item, field, currentLang = 'en') {
  if (!item) return '';
  if (typeof item === 'string') {
    return currentLang === 'es' ? t(item, currentLang) : item;
  }

  const isEs = currentLang === 'es';

  if (isEs) {
    // 1. Check explicit field_es (e.g. packageName_es, itemName_es, customName_es, category_es)
    if (field && item[`${field}_es`]) {
      return item[`${field}_es`];
    }
    // 2. Check dynamic translations object if present
    if (item.translations) {
      if (field && item.translations[field]?.es) return item.translations[field].es;
      if (item.translations.es) return item.translations.es;
    }
    // 3. Known entity Spanish fields
    if (field === 'packageName' && (item.packageName_es || item.name_es)) {
      return item.packageName_es || item.name_es;
    }
    if ((field === 'itemName' || field === 'name') && (item.itemName_es || item.name_es)) {
      return item.itemName_es || item.name_es;
    }
    if (field === 'category' && item.category_es) {
      return item.category_es;
    }
    if (item.customName_es) return item.customName_es;
    if (item.packageName_es) return item.packageName_es;
    if (item.itemName_es) return item.itemName_es;
    if (item.name_es) return item.name_es;
  }

  // Fallback to default English field
  if (field && item[field]) {
    const val = item[field];
    return isEs ? t(val, 'es') : val;
  }

  const defaultVal = item.packageName || item.itemName || item.name || item.title || item.label || '';
  return isEs ? t(defaultVal, 'es') : defaultVal;
}

// Identify "Disposition Permit" items (EN/ES) so Quote Summary and PDF place them in the right Non-Guaranteed column below Sales Tax
export function isDispositionPermitItem(item) {
  if (!item) return false;
  const candidates = typeof item === 'string'
    ? [item]
    : [item.name, item.itemName, item.name_es, item.itemName_es, item.label, item.title];
  return candidates.some((val) => {
    if (!val) return false;
    const normalized = String(val)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    return (
      normalized.includes('disposition permit') ||
      normalized.includes('permiso de disposicion')
    );
  });
}

// Identify "Memorial Package" items so they are consistently treated as Non-Guaranteed Cash Advance items
export function isMemorialPackageItem(item) {
  if (!item) return false;
  if (typeof item === 'string') {
    const s = item.trim().toLowerCase();
    return s === 'memorial' || s === 'memorial_package' || s.includes('memorial package') || s.includes('paquete memorial');
  }
  const id = String(item.id || item._id || '').trim().toLowerCase();
  const name = String(item.name || item.itemName || '').trim().toLowerCase();
  const nameEs = String(item.name_es || item.itemName_es || '').trim().toLowerCase();
  return (
    id === 'memorial' ||
    id === 'memorial_package' ||
    name.includes('memorial package') ||
    nameEs.includes('paquete memorial')
  );
}

// Strict classification helper for Guaranteed Merchandise vs Non-Guaranteed Cash Advance items
export function isGuaranteedItem(item) {
  if (!item) return false;

  // Memorial Package is always classified as a Non-Guaranteed Cash Advance item (never Section II Merchandise)
  if (isMemorialPackageItem(item)) {
    return false;
  }

  // 1. STRICT CATEGORY / TYPE PRIORITY
  // Check category and type fields from database / item object
  const cat = String(item.category || '').trim().toLowerCase();
  const type = String(item.type || '').trim().toLowerCase();

  // Explicit Non-Guaranteed check takes precedence:
  if (
    cat.includes('non') ||
    cat.includes('cash_advance') ||
    cat.includes('cash advance') ||
    type.includes('non') ||
    type.includes('cash_advance') ||
    type.includes('cash advance') ||
    item.isGuaranteed === false
  ) {
    return false;
  }

  // Explicit Guaranteed check:
  if (
    (cat.includes('guarant') && !cat.includes('non')) ||
    (type.includes('guarant') && !type.includes('non')) ||
    cat === 'merchandise' ||
    type === 'merchandise' ||
    item.isGuaranteed === true
  ) {
    return true;
  }

  return false;
}

// Check if service requires a casket
export function isCasketNeeded(service, selectedServiceObject = null) {
  if (!service && !selectedServiceObject) return true;
  let category = '';
  let s = '';
  let pkgName = '';
  if (selectedServiceObject && typeof selectedServiceObject === 'object') {
    category = String(selectedServiceObject.category || '').toLowerCase();
    pkgName = String(selectedServiceObject.packageName || selectedServiceObject.name || '').toLowerCase();
  }
  if (typeof service === 'object' && service !== null) {
    category = category || String(service.category || '').toLowerCase();
    pkgName = pkgName || String(service.packageName || service.name || service.id || service._id || '').toLowerCase();
    s = pkgName;
  } else {
    s = String(service || '').toLowerCase();
  }

  // Pure cremations that don't need a casket
  if (
    s === 'direct_cremation' ||
    s === 'memorial_cremation' ||
    s.includes('direct cremation') ||
    s.includes('memorial cremation') ||
    pkgName.includes('direct cremation') ||
    pkgName.includes('memorial cremation') ||
    (category.includes('cremat') && (s.includes('direct') || s.includes('memorial') || pkgName.includes('direct') || pkgName.includes('memorial')))
  ) {
    return false;
  }

  if (category === 'traditional' || category === 'ship-out') {
    return true;
  }
  if (CASKET_TYPES.includes(service) || CASKET_TYPES.includes(s) || CASKET_TYPES.includes(pkgName)) return true;
  if (s.includes('burial') || s.includes('traditional') || s.includes('funeral') || s.includes('two') || s.includes('one') || s.includes('ship') || s.includes('graveside') || s.includes('casket') || s.includes('complete')) {
    return true;
  }
  if (s === 'direct_cremation' || s === 'memorial_cremation' || s.includes('direct') || s.includes('memorial')) {
    return false;
  }
  return true;
}

// Check if service is a cremation
export function isCremation(service) {
  if (!service) return false;
  if (typeof service === 'object') {
    if (String(service.category || '').toLowerCase().includes('cremat')) return true;
    service = service.name || service.id || '';
  }
  const s = String(service).toLowerCase();
  return CREM_TYPES.includes(service) || s.includes('cremat');
}

// Check if service is a ship out
export function isShipOut(service) {
  if (!service) return false;
  if (typeof service === 'object') {
    if (String(service.category || '').toLowerCase().includes('ship')) return true;
    service = service.name || service.id || '';
  }
  const s = String(service).toLowerCase();
  return service === 'ship_traditional' || service === 'ship_direct' || s.includes('ship');
}

export function resolveHomeSlug(homeOrId, db) {
  if (!homeOrId) return 'optima';
  let name = '';
  let id = '';
  if (typeof homeOrId === 'object') {
    name = (homeOrId.name || '').toLowerCase();
    id = String(homeOrId._id || homeOrId.id || '').toLowerCase();
  } else {
    id = String(homeOrId).toLowerCase();
    const homeObj = (db?.homes || []).find(h => String(h.id || h._id).toLowerCase() === id);
    if (homeObj) {
      name = (homeObj.name || '').toLowerCase();
    }
  }
  if (name.includes('western') || id === 'western') return 'western';
  if (name.includes('felipe') || name.includes('bagues') || id === 'felipe') return 'felipe';
  if (name.includes('murillo') || id === 'murillo') return 'murillo';
  return 'optima';
}

// Retrieve package entry from database
export function getPackage(db, homeId, service) {
  if (!db || !db.packages) return null;
  if (db.packages[`${homeId}|${service}`]) {
    return db.packages[`${homeId}|${service}`];
  }
  const slug = resolveHomeSlug(homeId, db);
  return db.packages[`${slug}|${service}`] || null;
}

// Check if service is direct cremation
export function isDirectCremation(service, selectedServiceObject = null) {
  const s = String(service || '').toLowerCase();
  const cat = String(selectedServiceObject?.category || '').toLowerCase();
  const pkgName = String(selectedServiceObject?.packageName || selectedServiceObject?.name || '').toLowerCase();
  return (
    s === 'direct_cremation' ||
    s.includes('direct cremation') ||
    cat === 'direct cremation' ||
    cat.includes('direct cremation') ||
    pkgName.includes('direct cremation') ||
    (cat === 'cremation' && pkgName.includes('direct'))
  );
}

// Check if casket matches the selected service package
export function casketMatchesPackage(casket, service, selectedServiceObject = null) {
  if (!casket) return false;
  const pkgs = Array.isArray(casket?.assignedPackages) ? casket.assignedPackages : [];
  if (pkgs.length === 0) {
    return true; // Available for all packages
  }

  const s = String(service || '').toLowerCase().trim();
  const pkgId = String(selectedServiceObject?._id || selectedServiceObject?.id || '').toLowerCase().trim();
  const pkgName = String(selectedServiceObject?.packageName || selectedServiceObject?.name || '').toLowerCase().trim();
  const cat = String(selectedServiceObject?.category || '').toLowerCase().trim();

  // If no service selected yet, show all
  if (!s && !pkgId && !pkgName && !cat) return true;

  const hasMatch = pkgs.some(p => {
    if (!p) return false;
    const pStr = String(typeof p === 'object' ? (p?._id || p?.id || '') : p).toLowerCase().trim();
    if (!pStr) return false;

    if (pkgId && pStr === pkgId) return true;
    if (pkgName && (pStr === pkgName || pkgName.includes(pStr) || pStr.includes(pkgName))) return true;
    if (s && (pStr === s || s.includes(pStr))) return true;
    if (cat && (pStr === cat || cat.includes(pStr))) return true;

    if (pStr.includes('two') && (s.includes('two') || pkgName.includes('two') || pkgName.includes('2'))) return true;
    if (pStr.includes('one') && (s.includes('one') || pkgName.includes('one') || pkgName.includes('1'))) return true;
    if (pStr.includes('traditional cremation') && (s.includes('traditional_cremation') || pkgName.includes('traditional cremation'))) return true;
    if (pStr.includes('memorial cremation') && (s.includes('memorial_cremation') || pkgName.includes('memorial cremation'))) return true;
    if (pStr.includes('direct cremation') && (s.includes('direct_cremation') || pkgName.includes('direct cremation'))) return true;
    if ((pStr.includes('ship') || pStr.includes('forwarding')) && (isShipOut(s) || pkgName.includes('ship'))) return true;
    if (pStr.includes('traditional') && !pStr.includes('cremat') && (cat.includes('traditional') || s.includes('one') || s.includes('two'))) return true;

    return false;
  });

  // Strict filtering: If assignedPackages are defined, strictly require a match
  return hasMatch;
}

// Check casket eligibility strictly mapped to funeral home and package
export function isEligibleCasket(casket, homeId, service, db = null, selectedServiceObject = null) {
  if (!casket) return false;

  // 1. Strict Funeral Home Mapping
  let matchesHome = false;
  const assignedHome = casket.assignedFuneralHomeId || casket.funeralHomeId;
  if (assignedHome) {
    matchesHome = String(assignedHome) === String(homeId);
    if (!matchesHome && db?.homes) {
      const homeObj = db.homes.find(h => String(h.id || h._id) === String(homeId));
      if (homeObj && (String(homeObj._id) === String(assignedHome) || String(homeObj.id) === String(assignedHome))) {
        matchesHome = true;
      }
    }
  } else if (casket.assignment === 'Global (*)' || casket.assignment === '*' || casket.home === '*' || !casket.home) {
    matchesHome = true;
  } else {
    const slug = resolveHomeSlug(homeId, db);
    if (slug === 'murillo') {
      matchesHome = casket.home === 'murillo' || casket.home === 'optima';
    } else if (slug === 'western') {
      matchesHome = casket.home === 'western' || casket.home === 'optima';
    } else if (slug === 'felipe') {
      if (service === 'ship_direct' || service === 'ship_traditional') {
        matchesHome = Boolean(casket.id && casket.id.startsWith('felipe_ship_'));
      } else {
        matchesHome = (casket.home === 'felipe' && !casket.id.startsWith('felipe_ship_')) || casket.home === 'optima';
      }
    } else {
      matchesHome = casket.home === 'optima' || casket.home === '*' || !casket.home || String(casket.home) === String(homeId);
    }
  }

  // If fetched directly from the location catalog endpoint, ensure it is considered matched
  if (!matchesHome && (!casket.funeralHomeId || String(casket.home) === String(homeId))) {
    matchesHome = true;
  }

  if (!matchesHome) return false;

  // 2. Strict Service Package Mapping
  return casketMatchesPackage(casket, service, selectedServiceObject);
}

// Get matched location for a funeral home
export function getMatchedLocation(home, searchLocation) {
  if (!home) return null;
  const locations = home.locations && home.locations.length
    ? home.locations
    : (home.chapels && home.chapels.length
        ? home.chapels
        : [{ city: home.city, zip: home.zipCode || home.zip, county: home.county, surcharge: 0 }]);

  if (!searchLocation) return locations[0] || null;
  const q = searchLocation.trim().toLowerCase();
  return locations.find(l =>
    (l.city && l.city.toLowerCase().includes(q)) ||
    (l.zip && String(l.zip).includes(q)) ||
    (l.county && l.county.toLowerCase().includes(q))
  ) || locations[0];
}

// Core Mathematical State Logic for MemorialExpress
export function calculateQuote(q, db) {
  const h = q.home;
  const homeObj = q.selectedHomeObj || (db?.homes || []).find(x => x.id === h || x._id === h) || null;
  const rawTaxRate = q.taxRate !== undefined && q.taxRate !== null && !isNaN(Number(q.taxRate))
    ? Number(q.taxRate)
    : (homeObj?.taxRate !== undefined && homeObj?.taxRate !== null && !isNaN(Number(homeObj.taxRate))
        ? Number(homeObj.taxRate)
        : 11);
  const taxRatePercent = Math.max(0, rawTaxRate);
  const taxRateMultiplier = taxRatePercent / 100;
  const pkgFromDb = getPackage(db, h, q.service);
  const p = {
    section1: q.selectedServiceObject?.section1Price !== null && q.selectedServiceObject?.section1Price !== undefined
      ? Number(q.selectedServiceObject.section1Price)
      : (pkgFromDb?.section1 ?? 0),
    section2: q.selectedServiceObject?.section2Price !== null && q.selectedServiceObject?.section2Price !== undefined
      ? Number(q.selectedServiceObject.section2Price)
      : (pkgFromDb?.section2 ?? 0),
  };
  const allCaskets = db.caskets || [];
  let casket = null;
  const rawCasketId = String(q.casket || '').trim();
  const rawCasketObj = q.selectedCasketObject && typeof q.selectedCasketObject === 'object' && !Array.isArray(q.selectedCasketObject)
    ? q.selectedCasketObject
    : null;

  // Cart Integrity: If package explicitly skips/does not require a casket (e.g. Direct Cremation), strictly force casket to null
  const casketNeeded = isCasketNeeded(q.service, q.selectedServiceObject);
  if (casketNeeded) {
    if (rawCasketId) {
      casket = allCaskets.find(x => (x.id === rawCasketId || x._id === rawCasketId) && isEligibleCasket(x, h, q.service, db, q.selectedServiceObject));
    }
    if (!casket && rawCasketObj && (rawCasketObj._id || rawCasketObj.id || rawCasketObj.productCode || rawCasketObj.name)) {
      casket = {
        ...rawCasketObj,
        price: rawCasketObj.listPrice ?? rawCasketObj.price ?? 0
      };
    }
    if (casket) {
      const casketOverride = q.priceOverrides?.[casket.id] ?? q.priceOverrides?.[casket._id] ?? q.casketPrice;
      if (casketOverride !== undefined && casketOverride !== null && casketOverride !== '') {
        casket = { ...casket, price: Math.max(0, Number(casketOverride) || 0) };
      }
    }
  }

  const homeSlug = resolveHomeSlug(h, db);
  const westernDirectCremation = false;
  const westernRentalCasket = 0;
  const optimaRentalCasket = 0;
  const brassUrn = 0;
  const felipeRental = 0;
  const felipeAlternative = 0;
  const felipeAirTray = 0;

  // Urn calculation from live quote state
  let urn = Number(q.urnAllowance) || 0;

  const alternativeContainer = Number(q.alternativeContainer) || 0;

  // Addons filtering
  const allAddons = db.addons || [];
  const selectedAddonIds = q.addons || [];
  const overrides = q.priceOverrides || {};

  const activeAddons = allAddons.filter(a => {
    if (h === 'murillo' && a.home !== 'murillo') return false;
    if (h === 'felipe' && q.service === 'direct_cremation') return false;
    if (h === 'felipe' && q.service === 'memorial_cremation' && ['doves', 'escorts'].includes(a.id)) return false;
    if (h === 'felipe' && a.id === 'memorial') return false;
    if (h === 'optima' && q.service === 'direct_cremation') return false;
    if (h === 'western' ? (a.home !== 'western' && a.id !== 'air_tray') : a.home === 'western') return false;
    if (a.home !== '*' && a.home !== h) return false;

    if (q.service === 'ship_direct') {
      return h === 'murillo' ? selectedAddonIds.includes(a.id) : a.id === 'air_tray';
    }
    return selectedAddonIds.includes(a.id) || (a.id === 'air_tray' && q.service === 'ship_traditional');
  });

  const westernGuaranteed = activeAddons.filter(a =>
    a.id.startsWith('western_') &&
    !westernDirectCremation &&
    !(h === 'western' && q.service === 'memorial_cremation' && a.id === 'western_flower_spray')
  );
  const westernMemorialFlowers = h === 'western' && q.service === 'memorial_cremation' ? 250 : 0;

  const felipeGuaranteed = [];
  const felipeCashAddons = activeAddons.filter(a => a.home === 'felipe' && a.id.startsWith('felipe_'));

  const getItemPrice = a => {
    if (Object.prototype.hasOwnProperty.call(overrides, a.id)) {
      return Math.max(0, Number(overrides[a.id]) || 0);
    }
    return Math.max(0, Number(a.price) || 0);
  };

  const felipeGuaranteedPrice = felipeGuaranteed.reduce((tot, a) => tot + getItemPrice(a), 0);
  const westernGuaranteedPrice = westernGuaranteed.reduce((sum, a) => sum + getItemPrice(a), 0);

  const flower = activeAddons.find(a => a.id === 'flowers' || a.id === 'murillo_flowers' || a.id === 'felipe_flowers');
  const memorial = activeAddons.find(a => a.id === 'memorial');
  const escorts = activeAddons.find(a => a.id === 'escorts' || a.id === 'murillo_escort');
  const airTray = isShipOut(q.service) ? activeAddons.find(a => a.id === 'air_tray') : null;

  const flowersQty = flower ? Math.max(1, Math.floor(Number(q.flowersQty) || 1)) : 0;
  const escortQty = escorts ? Math.max(h === 'felipe' ? 2 : 1, Math.floor(Number(q.escortQty) || 1)) : 0;

  // Separate Guaranteed Add-ons (strictly based on isGuaranteedItem; excludes non-guaranteed items & Memorial Package)
  const rawGuaranteedCandidates = Array.isArray(q.guaranteedAddons) && q.guaranteedAddons.length > 0
    ? q.guaranteedAddons
    : (Array.isArray(q.selectedAddonObjects) ? q.selectedAddonObjects : []);

  const guaranteedAddons = rawGuaranteedCandidates.filter(isGuaranteedItem);
  const reclassifiedAsNonGuaranteed = rawGuaranteedCandidates.filter(a => a && !isGuaranteedItem(a));

  const guaranteedAddonsBasePrice = guaranteedAddons.reduce((tot, a) => tot + Number(a.totalPrice ?? a.price ?? 0), 0);
  const guaranteedAddonsTax = Math.round(guaranteedAddonsBasePrice * taxRateMultiplier * 100) / 100;

  // Breakdown of user non-guaranteed add-ons (strictly excluding guaranteed items, preserving any reclassified items)
  let added = [];
  const normalizeNonGuaranteedAddon = (a) => {
    const qty = Number(a.quantity) || 1;
    const unit = Number(a.unitPrice ?? (a.quantity ? (a.price / a.quantity) : a.price) ?? 0);
    const total = Number(a.totalPrice ?? (qty * unit) ?? a.price ?? 0);
    return {
      id: a.id,
      name: qty > 1 ? `${a.name} (${qty} × ${formatCatalogPrice(unit, a.isIncluded)})` : a.name,
      price: total,
      unitPrice: unit,
      quantity: qty,
      taxable: false,
      isGuaranteed: false,
      isIncluded: Boolean(a.isIncluded),
    };
  };

  if (
    (Array.isArray(q.nonGuaranteedAddons) && q.nonGuaranteedAddons.length > 0) ||
    reclassifiedAsNonGuaranteed.length > 0
  ) {
    const combinedNonG = [
      ...(Array.isArray(q.nonGuaranteedAddons) ? q.nonGuaranteedAddons : []),
      ...reclassifiedAsNonGuaranteed
    ];
    const seenKeys = new Set();
    added = combinedNonG
      .filter(a => {
        if (!a) return false;
        if (Number(a.totalPrice ?? a.price ?? 0) < 0) return false;
        if (String(a.id || '').startsWith('western_')) return false;
        if (isGuaranteedItem(a)) return false;
        const key = String(a.id || a._id || a.name || '').toLowerCase();
        if (key && seenKeys.has(key)) return false;
        if (key) seenKeys.add(key);
        return true;
      })
      .map(normalizeNonGuaranteedAddon);
  } else if (Array.isArray(q.selectedAddonObjects) && q.selectedAddonObjects.length > 0) {
    added = q.selectedAddonObjects
      .filter(a => Number(a.totalPrice ?? a.price ?? 0) >= 0 && !String(a.id || '').startsWith('western_') && !isGuaranteedItem(a))
      .map(normalizeNonGuaranteedAddon);
  } else {
    added = activeAddons
      .filter(a =>
        !['flowers', 'murillo_flowers', 'felipe_flowers', 'escorts', 'murillo_escort', 'air_tray'].includes(a.id) &&
        !a.id.startsWith('western_') &&
        !a.id.startsWith('felipe_') &&
        !isGuaranteedItem(a)
      )
      .map(a => ({
        id: a.id,
        name: a.name,
        price: h === 'felipe' && a.id === 'doves'
          ? (Object.prototype.hasOwnProperty.call(overrides, a.id) ? Math.max(0, Number(overrides[a.id]) || 0) : 350)
          : getItemPrice(a),
        taxable: false,
        isGuaranteed: false
      }));

    for (const a of felipeCashAddons) {
      added.push({ id: a.id, name: a.name, price: getItemPrice(a), taxable: false, isGuaranteed: false });
    }

    if (flower) {
      added.push({
        id: flower.id,
        name: `Flowers (${flowersQty} arrangement${flowersQty === 1 ? '' : 's'})`,
        price: getItemPrice(flower) * flowersQty,
        taxable: false,
        isGuaranteed: false
      });
    }

    if (escorts) {
      added.push({
        id: escorts.id,
        name: h === 'felipe'
          ? `Motorcycle escorts (${escortQty}; 10 vehicles, 25 miles included)`
          : `Funeral escorts (${escortQty})`,
        price: escortQty * (h === 'felipe' ? 200 : getItemPrice(escorts)),
        taxable: false,
        isGuaranteed: false
      });
    }
  }

  const certsCount = Number(q.certs || q.deathCertCount || 0);
  const deathCertFee = Number(q.deathCertUnitPrice || 0);
  const dispositionPermitFee = Number(q.dispositionPermitFee || 0);
  const mandatory = dispositionPermitFee + (certsCount * deathCertFee);

  const memorialPrice = h === 'murillo' ? 0 : (memorial && isGuaranteedItem(memorial) ? getItemPrice(memorial) : 0);
  const airTrayPrice = h === 'murillo'
    ? 0
    : (airTray ? (h === 'felipe' ? 250 : (h === 'western' ? 795 : getItemPrice(airTray))) : felipeAirTray);

  // Chapel location surcharge: mutually exclusive with branches / main location
  const selectedChapel = (q.selectedBranch || q.isMainLocation || q.selectedChapel === null)
    ? null
    : (q.selectedChapel || null);
  const matchedLoc = selectedChapel;
  const chapelExtra = Number(selectedChapel?.surcharge) || 0;

  // Section 1: Services (Guaranteed)
  const serviceS1 = q.selectedServiceObject?.section1Price ?? p.section1 ?? 0;
  const s1 = (Number(serviceS1) || 0) + chapelExtra;

  // Section 2: Merchandise (Guaranteed)
  const casketPrice = casket ? (casket.listPrice ?? casket.price ?? 0) : 0;
  const murilloCasket = h === 'murillo' && ['two_day', 'one_day'].includes(q.service) && casket
    ? Number(casketPrice) - Number(p.section2 || 0)
    : 0;

  const effectiveGuaranteedMerchandise = guaranteedAddonsBasePrice > 0 ? guaranteedAddonsBasePrice : memorialPrice;

  const s2 = (Number(p.section2) || 0) +
    (h === 'murillo' ? murilloCasket : casketPrice) +
    westernRentalCasket +
    optimaRentalCasket +
    felipeRental +
    alternativeContainer +
    brassUrn +
    effectiveGuaranteedMerchandise +
    airTrayPrice +
    westernGuaranteedPrice +
    felipeGuaranteedPrice;

  // Taxes: Configurable per-funeral-home tax rate applied strictly to Section II (Merchandise) items
  const defaultTaxRate = taxRateMultiplier;
  const guaranteedAddonsTotal = guaranteedAddonsBasePrice;
  const taxableAmount = (Number(casketPrice) || 0) + (Number(guaranteedAddonsTotal) || 0);
  const autoSalesTax = Math.round(taxableAmount * taxRateMultiplier * 100) / 100;
  const salesTax = autoSalesTax;
  const casketSalesTax = Math.round((Number(casketPrice) || 0) * taxRateMultiplier * 100) / 100;

  // Package-level hidden manual charge added silently to the final grand total
  const rawHiddenCharge = q.selectedServiceObject?.hiddenCharge ?? q.serviceObj?.hiddenCharge ?? q.hiddenCharge;
  const hiddenCharge = Math.max(0, Math.round((Number(rawHiddenCharge) || 0) * 100) / 100);

  // Consulate / Ship Fees
  const consulateRate = h === 'murillo' ? 300 : (h === 'western' ? 995 : (h === 'felipe' ? 660 : 400));
  const airfarePrice = Math.max(0, Number(q.airfarePrice) || 0);
  const shipFees = isShipOut(q.service) ? consulateRate + airfarePrice : 0;
  const felipeShipCharges = h === 'felipe' && isShipOut(q.service) ? 10 : 0;
  const felipeCremationFee = h === 'felipe' && isCremation(q.service) ? 300 : 0;

  const customItemsSum = Array.isArray(q.customNonGuaranteedItems)
    ? q.customNonGuaranteedItems.reduce((sum, it) => sum + (it?.name?.trim() ? (Math.max(0, parseFloat(it.price) || 0)) : 0), 0)
    : 0;

  // Non-Guaranteed Total
  const ng = added.reduce((tot, a) => tot + a.price, 0) +
    customItemsSum +
    mandatory +
    urn +
    salesTax +
    shipFees +
    westernMemorialFlowers +
    felipeShipCharges +
    felipeCremationFee;

  const total = Math.round((s1 + s2 + ng + hiddenCharge) * 100) / 100;

  return {
    s1,
    s2,
    totalGuaranteed: s1 + s2,
    ng,
    total,
    hiddenCharge,
    customItemsSum,
    customNonGuaranteedItems: q.customNonGuaranteedItems || [],
    casket: casket || null,
    casketPrice,
    packageData: p,
    itemizedServices: q.selectedServiceObject?.itemizedServices || null,
    serviceObj: q.selectedServiceObject || null,
    homeObj,
    matchedLoc,
    chapelExtra,
    salesTax,
    autoSalesTax,
    taxRate: taxRatePercent,
    taxRateMultiplier,
    casketSalesTax,
    taxableAmount,
    mandatory,
    urn,
    deathCertFee,
    certsCount,
    dispositionPermitFee,
    shipFees,
    airfarePrice,
    consulateRate,
    felipeShipCharges,
    felipeCremationFee,
    westernRentalCasket,
    optimaRentalCasket,
    felipeRental,
    alternativeContainer,
    brassUrn,
    memorialPrice: effectiveGuaranteedMerchandise,
    guaranteedAddons,
    guaranteedAddonsTotal: guaranteedAddonsBasePrice,
    guaranteedAddonsTax,
    airTrayPrice,
    westernGuaranteed,
    felipeGuaranteed,
    selectedChapel,
    selectedBranch: q.selectedBranch || null,
    chapelExtra,
    chapelSurcharge: chapelExtra,
    visitationHours: (q.selectedServiceObject?.visitationHours !== undefined && q.selectedServiceObject?.visitationHours !== null && q.selectedServiceObject?.visitationHours !== '' && !isNaN(Number(q.selectedServiceObject.visitationHours)))
      ? Number(q.selectedServiceObject.visitationHours)
      : ((pkgFromDb?.visitationHours !== undefined && pkgFromDb?.visitationHours !== null && pkgFromDb?.visitationHours !== '' && !isNaN(Number(pkgFromDb.visitationHours))) ? Number(pkgFromDb.visitationHours) : 0),
    funeralServiceHours: (q.selectedServiceObject?.funeralServiceHours !== undefined && q.selectedServiceObject?.funeralServiceHours !== null && q.selectedServiceObject?.funeralServiceHours !== '' && !isNaN(Number(q.selectedServiceObject.funeralServiceHours)))
      ? Number(q.selectedServiceObject.funeralServiceHours)
      : ((pkgFromDb?.funeralServiceHours !== undefined && pkgFromDb?.funeralServiceHours !== null && pkgFromDb?.funeralServiceHours !== '' && !isNaN(Number(pkgFromDb.funeralServiceHours))) ? Number(pkgFromDb.funeralServiceHours) : 0),
    transferMiles: (q.selectedServiceObject?.transferMiles !== undefined && q.selectedServiceObject?.transferMiles !== null && q.selectedServiceObject?.transferMiles !== '' && !isNaN(Number(q.selectedServiceObject.transferMiles)))
      ? Number(q.selectedServiceObject.transferMiles)
      : ((pkgFromDb?.transferMiles !== undefined && pkgFromDb?.transferMiles !== null && pkgFromDb?.transferMiles !== '' && !isNaN(Number(pkgFromDb.transferMiles))) ? Number(pkgFromDb.transferMiles) : 25),
    addedAddons: added
  };
}

/**
 * Returns the dynamic 9-item Section 1 Itemized Services breakdown,
 * gross subtotal, package savings, and total services amount.
 */
export function getItemizedServicesList(packageObj, calculation, isEs = false, selectedChapelArg = null) {
  const itemized =
    packageObj?.itemizedServices ||
    calculation?.packageData?.itemizedServices ||
    calculation?.itemizedServices ||
    {};

  const parseNum = (val) => {
    if (val === undefined || val === null) return 0;
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    const cleaned = String(val).replace(/[\$,]/g, '').trim();
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  };

  const getDisplayAmount = (val) => {
    if (val === undefined || val === null || val === '') return null;
    if (typeof val === 'number') return null;
    const str = String(val).trim();
    const cleaned = str.replace(/[\$,]/g, '');
    if (cleaned !== '' && !isNaN(Number(cleaned))) return null;
    if (str.toLowerCase() === 'incl' || str.toLowerCase() === 'included') {
      return '$ incl';
    }
    return str.startsWith('$') ? str : `$ ${str}`;
  };

  const hasItemizedValues =
    itemized &&
    typeof itemized === 'object' &&
    Object.entries(itemized).some(([k, v]) => {
      if (k === 'otherServices') return false;
      if (v === undefined || v === null) return false;
      const s = String(v).trim();
      return s !== '' && s !== '0';
    });

  const chapel = selectedChapelArg || calculation?.selectedChapel || null;
  const chapelSurcharge = Number(chapel?.surcharge) || 0;

  const resolveNumericMeta = (candidates, fallbackVal = 0) => {
    for (const val of candidates) {
      if (val !== undefined && val !== null && val !== '' && !isNaN(Number(val))) {
        return Number(val);
      }
    }
    return fallbackVal;
  };

  const hours = resolveNumericMeta(
    [
      packageObj?.visitationHours,
      calculation?.packageData?.visitationHours,
      calculation?.serviceObj?.visitationHours,
      calculation?.visitationHours,
    ],
    0
  );

  const visitationDesc = (hours !== undefined && hours !== null && Number(hours) > 0)
    ? (isEs ? `Velación (${Number(hours)} horas)` : `Visitation (${Number(hours)} hours)`)
    : (isEs ? 'Velación' : 'Visitation');

  const funeralHours = resolveNumericMeta(
    [
      packageObj?.funeralServiceHours,
      packageObj?.funeralHours,
      packageObj?.serviceHours,
      calculation?.packageData?.funeralServiceHours,
      calculation?.packageData?.funeralHours,
      calculation?.packageData?.serviceHours,
      calculation?.serviceObj?.funeralServiceHours,
      calculation?.serviceObj?.funeralHours,
      calculation?.serviceObj?.serviceHours,
      calculation?.funeralServiceHours,
      calculation?.funeralHours,
      calculation?.serviceHours,
    ],
    0
  );

  const funeralServiceDesc = (funeralHours !== undefined && funeralHours !== null && Number(funeralHours) > 0)
    ? (isEs ? `Servicio funerario / memorial (${Number(funeralHours)} horas)` : `Funeral/memorial service (${Number(funeralHours)} hours)`)
    : (isEs ? 'Servicio funerario / memorial' : 'Funeral/memorial service');

  const miles = resolveNumericMeta(
    [
      packageObj?.transferMiles,
      calculation?.packageData?.transferMiles,
      calculation?.serviceObj?.transferMiles,
      calculation?.transferMiles,
    ],
    25
  );

  const transferDesc = isEs
    ? `Traslado del difunto (${miles} millas)`
    : `Transfer (${miles} miles)`;

  let arrangements = parseNum(itemized.arrangements);
  let transfer = parseNum(itemized.transfer);
  let embalming = parseNum(itemized.embalming);
  let otherPreparation = parseNum(itemized.otherPreparation);
  let visitation = parseNum(itemized.visitation);
  let funeralService = parseNum(itemized.funeralService);
  let funeralCoach = parseNum(itemized.funeralCoach);
  let utilityVehicles = parseNum(itemized.utilityVehicles);
  let packageSavings = parseNum(itemized.packageSavings);

  const directS1 = Number(
    calculation?.packageData?.section1 ||
    packageObj?.section1Price ||
    0
  );

  if (!hasItemizedValues) {
    // If not explicitly itemized, use standard baseline with dynamic package savings
    const targetTotal = directS1 > 0 ? directS1 : 3395.0;
    arrangements = 2050.0;
    transfer = 695.0;
    embalming = 525.0;
    otherPreparation = 200.0;
    visitation = 300.0;
    funeralService = 150.0;
    funeralCoach = 375.0;
    utilityVehicles = 100.0;
    const gross = 4395.0;
    packageSavings = Math.round((gross - targetTotal) * 100) / 100;
  }

  const customOtherRows = Array.isArray(itemized.otherServices)
    ? itemized.otherServices
        .filter(o => o && (o.name || o.customName_es || o.name_es) && String(o.name || o.customName_es || o.name_es).trim() !== '')
        .map((o, idx) => {
          const rawDesc = isEs
            ? (o.customName_es || o.name_es || t(o.name, 'es') || o.name)
            : (o.name || o.customName_es || o.name_es);
          return {
            key: `otherService_${idx}`,
            desc: String(rawDesc).trim(),
            amount: parseNum(o.price),
            displayAmount: getDisplayAmount(o.price),
            rawAmount: o.price
          };
        })
    : [];

  const customOtherTotal = customOtherRows.reduce((sum, r) => sum + r.amount, 0);

  const grossTotal =
    arrangements +
    transfer +
    embalming +
    otherPreparation +
    visitation +
    funeralService +
    funeralCoach +
    utilityVehicles +
    customOtherTotal +
    chapelSurcharge;

  const totalServices = Math.max(0, grossTotal - packageSavings);

  const formatRow = (key, desc, rawVal, defaultAmt) => {
    const val = rawVal !== undefined ? rawVal : defaultAmt;
    return {
      key,
      desc,
      amount: parseNum(val),
      displayAmount: getDisplayAmount(val),
      rawAmount: val
    };
  };

  const rows = [
    formatRow('arrangements', isEs ? 'Arreglos y servicios del personal profesional' : 'Arrangements and professional staff', itemized.arrangements, arrangements),
    formatRow('transfer', transferDesc, itemized.transfer, transfer),
    formatRow('embalming', isEs ? 'Embalsamamiento / refrigeración' : 'Embalming / refrigeration', itemized.embalming, embalming),
    formatRow('otherPreparation', isEs ? 'Otra preparación' : 'Other preparation', itemized.otherPreparation, otherPreparation),
    formatRow('visitation', visitationDesc, itemized.visitation, visitation),
    formatRow('funeralService', funeralServiceDesc, itemized.funeralService, funeralService),
    formatRow('funeralCoach', isEs ? 'Carroza funeraria' : 'Funeral coach', itemized.funeralCoach, funeralCoach),
    formatRow('utilityVehicles', isEs ? 'Vehículos utilitarios / otros' : 'Utility vehicles / other', itemized.utilityVehicles, utilityVehicles),
    ...customOtherRows,
    ...(chapelSurcharge > 0 ? [{
      key: 'chapelSurcharge',
      desc: isEs
        ? `Recargo de Capilla: ${chapel?.name || chapel?.city || 'Capilla Seleccionada'}`
        : `Chapel Surcharge: ${chapel?.name || chapel?.city || 'Selected Chapel'}`,
      amount: chapelSurcharge
    }] : []),
    { key: 'packageSavings', desc: isEs ? 'Ahorro de paquete' : 'Package savings', amount: -Math.abs(packageSavings), isSavings: true },
  ];

  return {
    rows,
    grossTotal,
    packageSavings,
    totalServices,
  };
}
