import { jsPDF } from 'jspdf';
import { formatMoney, formatCurrency, formatCatalogPrice, getItemizedServicesList, t, getLocalizedText, isCasketNeeded, isGuaranteedItem, isDispositionPermitItem } from './quoteLogic.js';

function getTranslatedServiceTitle(title, isEs) {
  if (!isEs) return title;
  const lower = String(title || '').toLowerCase();
  if (lower.includes('two-day') || lower.includes('two day')) return 'SERVICIO FUNERARIO DE DOS DÍAS';
  if (lower.includes('one-day') || lower.includes('one day')) return 'SERVICIO FUNERARIO DE UN DÍA';
  if (lower.includes('traditional cremation')) return 'CREMACIÓN TRADICIONAL';
  if (lower.includes('memorial cremation')) return 'CREMACIÓN CON SERVICIO MEMORIAL';
  if (lower.includes('direct cremation')) return 'CREMACIÓN DIRECTA';
  if (lower.includes('ship out with') || lower.includes('ship-out with')) return 'TRASLADO / ENVÍO CON SERVICIO';
  if (lower.includes('direct ship')) return 'TRASLADO / ENVÍO DIRECTO';
  return t(title, 'es');
}

export function generateFSAPdf({ quote, calculation, db, lang = 'en' }) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
  });

  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 28;
  const contentWidth = pageWidth - margin * 2;
  let y = margin + 4;

  const isEs = lang === 'es';

  // Colors
  const black = [0, 0, 0];
  const mutedGray = [100, 116, 139];
  const greenHeader = [22, 128, 59]; // #16803b
  const lightGreenBg = [234, 245, 234]; // #eaf5ea
  const tanBg = [253, 250, 240]; // #fdfaf0
  const tanBorder = [242, 226, 190]; // #f2e2be
  const tanText = [120, 53, 15]; // #78350f
  const borderLight = [203, 213, 225];

  // ================= 1. DYNAMIC SECTION I SERVICES =================
  const selectedChapel = quote?.selectedChapel || calculation?.selectedChapel || null;
  const itemizedBreakdown = getItemizedServicesList(
    quote?.selectedServiceObject || calculation?.serviceObj,
    calculation,
    isEs,
    selectedChapel
  );
  const dynamicItemizedServices = itemizedBreakdown.rows;
  const effectiveServicesTotal = itemizedBreakdown.totalServices;

  // ================= 2. DYNAMIC (CONTEXT-BASED) ELEMENTS =================
  const homeObj = calculation?.homeObj || quote?.selectedHomeObj || {};
  const taxRatePercent = calculation?.taxRate !== undefined && calculation?.taxRate !== null && !isNaN(Number(calculation.taxRate))
    ? Number(calculation.taxRate)
    : (homeObj?.taxRate !== undefined && homeObj?.taxRate !== null && !isNaN(Number(homeObj.taxRate))
        ? Number(homeObj.taxRate)
        : (quote?.taxRate !== undefined && quote?.taxRate !== null && !isNaN(Number(quote.taxRate))
            ? Number(quote.taxRate)
            : 11));
  const dynamicTaxRateMultiplier = taxRatePercent / 100;
  const STATIC_SALES_TAX_RATE = dynamicTaxRateMultiplier;
  const serviceKey = quote?.service || 'one_day';
  const serviceObj = quote?.selectedServiceObject || calculation?.serviceObj || {};
  const rawServiceTitle = (getLocalizedText(serviceObj, 'packageName', isEs ? 'es' : 'en') || quote?.serviceName || calculation?.serviceTitle || 'ONE-DAY FUNERAL').toUpperCase();
  const serviceTitle = getTranslatedServiceTitle(rawServiceTitle, isEs);

  const isCremation = serviceKey.includes('cremation');
  const isShip = serviceKey.includes('ship');
  const isBurial = !isCremation && !isShip;

  // Casket Selection Guard: Strictly check if a casket was explicitly chosen (never fall back to calculation.s2 or alternative containers)
  // Cart Integrity: If package does not need a casket (like Direct Cremation), strictly force casket to null
  const casketNeeded = isCasketNeeded(serviceKey, serviceObj || calculation?.serviceObj);

  // Robust Casket Resolution: check quote, calculation, and db lookup
  const rawPayloadCasket =
    quote?.selectedCasket ||
    quote?.selectedCasketObject ||
    (typeof quote?.casket === 'object' && quote?.casket !== null ? quote.casket : null) ||
    calculation?.casket ||
    quote?.casketObj ||
    null;

  let resolvedCasket = (rawPayloadCasket && typeof rawPayloadCasket === 'object') ? { ...rawPayloadCasket } : null;

  // If only an ID was provided, look up the complete casket model in db.caskets
  if (!resolvedCasket || !resolvedCasket.name) {
    const rawId = String(quote?.casket?._id || quote?.casket?.id || quote?.casket || quote?.selectedCasket || '').trim();
    if (rawId && Array.isArray(db?.caskets) && db.caskets.length > 0) {
      const found = db.caskets.find(c => String(c._id || c.id) === rawId);
      if (found) {
        resolvedCasket = { ...found, ...(resolvedCasket || {}) };
      }
    }
  }

  const isDirectCremation =
    serviceKey === 'direct_cremation' ||
    serviceKey === 'memorial_cremation' ||
    (serviceObj?.category === 'Cremation' &&
      (String(serviceObj?.packageName || serviceObj?.name || '').toLowerCase().includes('direct') ||
       String(serviceObj?.packageName || serviceObj?.name || '').toLowerCase().includes('memorial')));

  const hasSelectedCasket = !isDirectCremation && casketNeeded && Boolean(
    resolvedCasket && (resolvedCasket._id || resolvedCasket.id || resolvedCasket.name || resolvedCasket.itemName || resolvedCasket.price !== undefined || resolvedCasket.listPrice !== undefined)
  );

  const casket = hasSelectedCasket ? resolvedCasket : null;
  const dynamicCasketPrice = hasSelectedCasket && casket
    ? Number(casket.price ?? casket.listPrice ?? calculation?.casketPrice ?? 0)
    : 0;
  const dynamicCasketName = hasSelectedCasket && casket
    ? (getLocalizedText(casket, 'name', isEs ? 'es' : 'en') || casket.itemName || casket.name || casket.casketName || '')
    : '';
  const dynamicManufacturer = hasSelectedCasket && casket ? (casket.manufacturer || '') : '';
  let dynamicInterior = hasSelectedCasket && casket
    ? (casket.interiorFabricAndColor || casket.interiorFabricColor || casket.interiorExterior || casket.interior || '')
    : '';
  let dynamicExterior = hasSelectedCasket && casket
    ? (casket.exteriorColor || casket.exterior || casket.color || '')
    : '';
  let dynamicConstruction = hasSelectedCasket && casket
    ? (casket.constructionAndType || casket.constructionType || casket.construction || casket.material || '')
    : '';
  const dynamicModel = hasSelectedCasket && casket ? (casket.modelNumber || casket.model || '') : '';

  // Fallbacks: If discrete specs aren't separately populated, parse from specifications / description string
  if (hasSelectedCasket && casket) {
    const specsStr = String(casket.specifications || casket.description || '').trim();
    if (specsStr) {
      const parts = specsStr.split(/[;,]/).map(p => p.trim()).filter(Boolean);
      if (!dynamicConstruction && parts[0]) dynamicConstruction = parts[0];
      if (!dynamicExterior && parts[1]) dynamicExterior = parts[1];
      if (!dynamicInterior && parts[2]) dynamicInterior = parts[2];
    }
  }

  // Guaranteed Add-ons from Step 5 (strictly based on isGuaranteedItem; excludes non-guaranteed items & Memorial Package)
  const rawGuaranteedCandidates = Array.isArray(calculation?.guaranteedAddons) && calculation.guaranteedAddons.length > 0
    ? calculation.guaranteedAddons
    : (Array.isArray(quote?.guaranteedAddons) && quote.guaranteedAddons.length > 0
        ? quote.guaranteedAddons
        : (Array.isArray(quote?.selectedAddonObjects) ? quote.selectedAddonObjects : []));

  const guaranteedAddons = rawGuaranteedCandidates.filter(isGuaranteedItem);
  const reclassifiedNonGuaranteed = rawGuaranteedCandidates.filter(a => a && !isGuaranteedItem(a));

  const guaranteedAddonsTotal = guaranteedAddons.reduce(
    (sum, a) => sum + Number(a.totalPrice ?? a.price ?? 0),
    0
  );

  // Sales tax on guaranteed merchandise
  const guaranteedAddonsTax = Math.round(guaranteedAddonsTotal * dynamicTaxRateMultiplier * 100) / 100;

  // Add base price of selected guaranteedAddons to Section 2 TOTAL MERCHANDISE and TOTAL GUARANTEED FUNERAL PRICE
  const dynamicTotalMerchandise = dynamicCasketPrice + guaranteedAddonsTotal;
  const dynamicTotalGuaranteed = effectiveServicesTotal + dynamicTotalMerchandise;

  // Sales tax across all Section II (Merchandise) items + package-level Manual Tax ($)
  const casketSalesTax = Math.round(dynamicCasketPrice * dynamicTaxRateMultiplier * 100) / 100;
  const autoSalesTax = Math.round((dynamicCasketPrice + guaranteedAddonsTotal) * dynamicTaxRateMultiplier * 100) / 100;
  const rawManualTax =
    quote?.selectedServiceObject?.manualTax ??
    quote?.serviceObj?.manualTax ??
    calculation?.serviceObj?.manualTax ??
    (quote?.manualTax !== undefined && quote?.manualTax !== null && quote?.manualTax !== ''
      ? quote.manualTax
      : calculation?.manualTax);
  const manualTax = Math.max(0, Math.round((Number(rawManualTax) || 0) * 100) / 100);
  const dynamicSalesTax = Math.round((autoSalesTax + manualTax) * 100) / 100;

  // Dynamic Selected Non-Guaranteed Add-ons (Flowers, Memorial Package, etc. - strictly excluding guaranteed items)
  const baseNonGuaranteed = Array.isArray(calculation?.addedAddons)
    ? calculation.addedAddons
    : (quote?.nonGuaranteedAddons || quote?.selectedAddonObjects || []);

  const seenNonGKeys = new Set();
  const dynamicSelectedAddons = [...baseNonGuaranteed, ...reclassifiedNonGuaranteed]
    .filter(addon => {
      if (!addon) return false;
      const aPrice = typeof addon === 'object' && addon.price !== undefined ? Number(addon.totalPrice ?? addon.price) : 0;
      const aName = typeof addon === 'string' ? addon : (addon.name || '');
      const aId = typeof addon === 'object' && addon.id ? String(addon.id) : '';
      if (aPrice < 0) return false;
      if (aName.startsWith('western_') || aName.startsWith('felipe_')) return false;
      if (aId.startsWith('western_') || aId.startsWith('felipe_')) return false;
      if (isGuaranteedItem(addon)) return false;
      const dedupKey = (aId || aName).toLowerCase();
      if (dedupKey && seenNonGKeys.has(dedupKey)) return false;
      if (dedupKey) seenNonGKeys.add(dedupKey);
      return true;
    });

  const dynamicAddonsTotal = dynamicSelectedAddons.reduce(
    (sum, a) => sum + (typeof a === 'object' ? Number(a.totalPrice ?? a.price ?? 0) : 0),
    0
  );

  // Custom manual non-guaranteed items from Step 5
  const customNonGuaranteedItems = (Array.isArray(quote?.customNonGuaranteedItems)
    ? quote.customNonGuaranteedItems
    : (Array.isArray(calculation?.customNonGuaranteedItems) ? calculation.customNonGuaranteedItems : []))
    .filter(item => item && item.name && item.name.trim() !== '')
    .map(item => ({
      name: item.name.trim(),
      price: Math.max(0, parseFloat(item.price) || 0)
    }));

  const customItemsTotal = customNonGuaranteedItems.reduce((sum, it) => sum + it.price, 0);

  const dynamicTotalNonGuaranteed = dynamicAddonsTotal + customItemsTotal + dynamicSalesTax;
  const dynamicGrandTotal = dynamicTotalGuaranteed + dynamicTotalNonGuaranteed;

  const selectedBranch = quote?.selectedBranch || calculation?.selectedBranch;
  const dynamicFirmName = selectedBranch?.branchName || calculation?.firmName || (homeObj.name || quote?.homeName || 'Felipe Bagues Mortuary — Los Angeles (Funeral Home)');
  const branchCityZip = [
    selectedBranch?.city,
    selectedBranch?.zipCode || selectedBranch?.zip
  ].filter(Boolean).join(' ');

  const branchAddress = selectedBranch
    ? [selectedBranch.streetAddress, branchCityZip].filter(Boolean).join(', ')
    : '';
  const dynamicFirmAddress = branchAddress || calculation?.firmAddress || (
    homeObj.streetAddress ||
    homeObj.address ||
    calculation?.matchedLoc?.address ||
    '1930 E. First Street, Los Angeles, CA 90033'
  );
  const dynamicFirmPhone = selectedBranch?.phone || calculation?.firmPhone || homeObj.phone || '(323) 268-0759';

  // ================= 1. DOCUMENT HEADER =================
  doc.setTextColor(...black);
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text(
    isEs
      ? 'DECLARACIÓN DE BIENES Y SERVICIOS FUNERARIOS SELECCIONADOS'
      : 'STATEMENT OF FUNERAL GOODS AND SERVICES SELECTED',
    pageWidth / 2,
    y + 10,
    { align: 'center' }
  );
  y += 18;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(...mutedGray);
  doc.text(
    isEs ? 'Borrador de cotización / No es un acuerdo firmado' : 'Draft quotation / Not a signed agreement',
    pageWidth / 2,
    y + 2,
    { align: 'center' }
  );
  y += 10;

  // ================= 2. GREEN SERVICE TITLE BANNER =================
  doc.setDrawColor(...greenHeader);
  doc.setLineWidth(1.2);
  doc.rect(margin, y, contentWidth, 20);
  doc.setTextColor(...greenHeader);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(serviceTitle, pageWidth / 2, y + 14, { align: 'center' });
  y += 26;

  // ================= 3. TWO-COLUMN CONTAINER: SECTION I & SECTION II (DYNAMIC HEIGHT) =================
  const colWidth = contentWidth / 2;
  const priceColW = 55;
  const startGridY = y;

  // Build Section II Merchandise rows upfront so both columns can be measured before drawing
  const guaranteedMerchRows = guaranteedAddons.length > 0
    ? guaranteedAddons.map(item => {
        const translatedName = isEs ? (getLocalizedText(item, 'name', 'es') || t(item.name, 'es')) : (item.name || '');
        const isItemIncluded = Boolean(item.isIncluded);
        const rawUnitPrice = item.unitPrice !== undefined ? item.unitPrice : item.price;
        const unitNum = Number(rawUnitPrice ?? 0);
        const unitDisplay = isItemIncluded ? 'Incl' : formatCurrency(unitNum);
        const labelText = item.quantity > 1 ? `${translatedName} (${item.quantity} × ${unitDisplay})` : translatedName;
        const rawPrice = item.totalPrice !== undefined ? item.totalPrice : item.price;
        const itemPrice = Number(rawPrice ?? 0);
        const priceVal = isItemIncluded ? 'Incl' : formatCurrency(itemPrice);
        return {
          label: labelText,
          val: priceVal,
          isBoldVal: true,
        };
      })
    : [{
        label: isEs ? 'No se seleccionó mercancía garantizada adicional' : 'No additional guaranteed merchandise selected',
        val: '',
        isItalic: true,
      }];

  const casketPriceNum = Number(dynamicCasketPrice ?? 0);
  const casketPriceVal = hasSelectedCasket
    ? (casket?.isIncluded ? 'Incl' : formatCurrency(casketPriceNum))
    : '';

  const merchRows = [
    { label: isEs ? 'Ataúd' : 'Casket', val: casketPriceVal, isBold: true },
    { label: isEs ? 'Fabricante' : 'Manufacturer', val: dynamicManufacturer },
    { label: isEs ? 'Nombre' : 'Name', val: dynamicCasketName, isBoldVal: true },
    { label: isEs ? 'Tela y color interior' : 'Interior fabric and color', val: dynamicInterior },
    { label: isEs ? 'Color exterior' : 'Exterior color', val: dynamicExterior },
    { label: isEs ? 'Construcción y tipo' : 'Construction and type', val: dynamicConstruction },
    { label: isEs ? 'Número de modelo' : 'Model number', val: dynamicModel },
    { label: isEs ? 'Contenedor Exterior de Entierro' : 'Outer Burial Container', val: '', isBold: true },
    { label: isEs ? 'Fabricante' : 'Manufacturer', val: '' },
    { label: isEs ? 'Descripción' : 'Description', val: '' },
    { label: isEs ? 'Construcción' : 'Construction', val: '' },
    { label: isEs ? 'Número de modelo' : 'Model number', val: '' },
    { label: isEs ? 'Mercancía Garantizada' : 'Guaranteed Merchandise', val: '', isHeader: true, isBold: true },
    ...guaranteedMerchRows,
  ];

  // Measure Section I (Left) & Section II (Right) heights dynamically so TOTAL rows NEVER overlap items
  const leftFixedTopH = 14 + 3 + 34 + 3 + 12; // Header(14) + OptionBox(40) + Subheader(12) = 66
  const rightFixedTopH = 14 + 13; // Header(14) + Checkboxes(13) = 27
  const leftLabelMaxW = colWidth - priceColW - 10;
  const rightLabelMaxW = colWidth - priceColW - 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  const measuredLeftRows = dynamicItemizedServices.map((row) => {
    const wrapped = doc.splitTextToSize(String(row.desc || ''), leftLabelMaxW);
    const height = Math.max(15, wrapped.length * 8.5 + 6.5);
    return { ...row, wrapped, height };
  });
  const leftRowsTotalH = measuredLeftRows.reduce((sum, r) => sum + r.height, 0);

  const measuredMerchRows = merchRows.map((mRow) => {
    doc.setFont('helvetica', mRow.isBold ? 'bold' : (mRow.isItalic ? 'italic' : 'normal'));
    doc.setFontSize(mRow.isItalic ? 6 : 6.8);
    const wrapped = doc.splitTextToSize(String(mRow.label || ''), rightLabelMaxW);
    let valWrapped = [];
    if (mRow.val !== undefined && mRow.val !== null && mRow.val !== '') {
      doc.setFont('helvetica', mRow.isBold || mRow.isBoldVal ? 'bold' : 'normal');
      doc.setFontSize(mRow.isBold || mRow.isBoldVal ? 6.8 : 6.4);
      valWrapped = doc.splitTextToSize(String(mRow.val), priceColW - 6);
    }
    const maxLines = Math.max(wrapped.length, valWrapped.length, 1);
    const height = Math.max(14, maxLines * 8.5 + 5.5);
    return { ...mRow, wrapped, valWrapped, height };
  });
  const rightRowsTotalH = measuredMerchRows.reduce((sum, r) => sum + r.height, 0);

  const totalRowH = 16; // TOTAL SERVICES / TOTAL MERCHANDISE
  const guaranteedRowH = 16; // TOTAL GUARANTEED FUNERAL PRICE
  const minBodyH = 238; // Maintains crisp original proportions when there are few items
  const bodyHeight = Math.max(minBodyH, leftFixedTopH + leftRowsTotalH + 4, rightFixedTopH + rightRowsTotalH + 4);
  const colHeight = bodyHeight + totalRowH + guaranteedRowH;

  const leftBottomY = startGridY + bodyHeight;
  const totalMerchY = startGridY + bodyHeight;
  const totalGuaranteedY = startGridY + bodyHeight + totalRowH;

  doc.setDrawColor(...black);
  doc.setLineWidth(1);
  doc.rect(margin, startGridY, contentWidth, colHeight);
  doc.line(margin + colWidth, startGridY, margin + colWidth, totalGuaranteedY);

  // ---------- LEFT COLUMN: SECTION I — SERVICES ----------
  let leftY = startGridY;

  // Column Header
  doc.setFillColor(255, 255, 255);
  doc.rect(margin, leftY, colWidth, 14, 'F');
  doc.setDrawColor(...black);
  doc.line(margin, leftY + 14, margin + colWidth, leftY + 14);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(isEs ? 'Sección I — Servicios' : 'Section I — Services', margin + 4, leftY + 10);
  leftY += 14;

  // Package Plan Option Inner Box
  const optBoxY = leftY + 3;
  const optBoxH = 34;
  doc.setDrawColor(...black);
  doc.rect(margin + 3, optBoxY, colWidth - 6, optBoxH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(isEs ? 'Opción de Paquete' : 'Package Plan Option', margin + 6, optBoxY + 9);
  doc.setTextColor(...greenHeader);
  doc.setFontSize(9.5);
  doc.text(serviceTitle, margin + 6, optBoxY + 20);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.text(
    isEs
      ? 'Ver descripción completa en el adjunto (Lista General de Precios de Referencia).'
      : 'See full description on attachment (Reference General Price List).',
    margin + 6,
    optBoxY + 29
  );
  leftY = optBoxY + optBoxH + 3;

  // Itemized Services Title
  doc.line(margin, leftY, margin + colWidth, leftY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(isEs ? 'Servicios Detallados' : 'Itemized Services', margin + 4, leftY + 9);
  leftY += 12;
  doc.line(margin, leftY, margin + colWidth, leftY);

  const leftTablePriceX = margin + colWidth - priceColW;
  doc.line(leftTablePriceX, leftY, leftTablePriceX, leftBottomY);

  measuredLeftRows.forEach((row) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...black);
    doc.text(row.wrapped, margin + 4, leftY + 10.5);

    doc.setFont('helvetica', 'bold');
    if (row.isSavings || row.amount < 0) {
      doc.setTextColor(185, 28, 28);
      doc.text(`-${formatMoney(Math.abs(row.amount))}`, margin + colWidth - 4, leftY + 10.5, { align: 'right' });
    } else {
      doc.setTextColor(...black);
      const text = row.displayAmount || formatMoney(row.amount);
      doc.text(text, margin + colWidth - 4, leftY + 10.5, { align: 'right' });
    }

    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.5);
    doc.line(margin, leftY + row.height, margin + colWidth, leftY + row.height);
    leftY += row.height;
  });

  // Section I Total at bottom of left column
  doc.setDrawColor(...black);
  doc.setLineWidth(1);
  doc.line(margin, leftBottomY, margin + colWidth, leftBottomY);
  doc.line(leftTablePriceX, leftBottomY, leftTablePriceX, totalGuaranteedY);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(isEs ? 'TOTAL SERVICIOS' : 'TOTAL SERVICES', margin + 4, leftBottomY + 11);
  doc.text(formatMoney(effectiveServicesTotal), margin + colWidth - 4, leftBottomY + 11, { align: 'right' });

  // ---------- RIGHT COLUMN: SECTION II — MERCHANDISE (DYNAMIC) ----------
  let rightX = margin + colWidth;
  let rightY = startGridY;

  // Column Header
  doc.setFillColor(255, 255, 255);
  doc.rect(rightX, rightY, colWidth, 14, 'F');
  doc.setDrawColor(...black);
  doc.setLineWidth(1);
  doc.line(rightX, rightY + 14, rightX + colWidth, rightY + 14);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(isEs ? 'Sección II — Mercancía' : 'Section II — Merchandise', rightX + 4, rightY + 10);
  rightY += 14;

  // Checkboxes Row: Burial, Cremation, Other
  const cbSize = 7.5;
  const cbY = rightY + 2.5;

  // 1. Burial
  const bBoxX = rightX + 6;
  doc.setDrawColor(...black);
  doc.setLineWidth(0.75);
  doc.rect(bBoxX, cbY, cbSize, cbSize);
  if (isBurial) {
    doc.setLineWidth(1.1);
    doc.line(bBoxX + 1.5, cbY + 3.8, bBoxX + 3.2, cbY + 5.8);
    doc.line(bBoxX + 3.2, cbY + 5.8, bBoxX + 6.2, cbY + 1.8);
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...black);
  doc.text(isEs ? 'Entierro' : 'Burial', bBoxX + cbSize + 4, rightY + 8.5);

  // 2. Cremation
  const cBoxX = rightX + 58;
  doc.setLineWidth(0.75);
  doc.rect(cBoxX, cbY, cbSize, cbSize);
  if (isCremation) {
    doc.setLineWidth(1.1);
    doc.line(cBoxX + 1.5, cbY + 3.8, cBoxX + 3.2, cbY + 5.8);
    doc.line(cBoxX + 3.2, cbY + 5.8, cBoxX + 6.2, cbY + 1.8);
  }
  doc.text(isEs ? 'Cremación' : 'Cremation', cBoxX + cbSize + 4, rightY + 8.5);

  // 3. Other
  const oBoxX = rightX + 120;
  doc.setLineWidth(0.75);
  doc.rect(oBoxX, cbY, cbSize, cbSize);
  if (isShip) {
    doc.setLineWidth(1.1);
    doc.line(oBoxX + 1.5, cbY + 3.8, oBoxX + 3.2, cbY + 5.8);
    doc.line(oBoxX + 3.2, cbY + 5.8, oBoxX + 6.2, cbY + 1.8);
  }
  doc.text(isEs ? 'Otro' : 'Other', oBoxX + cbSize + 4, rightY + 8.5);

  rightY += 13;
  doc.setLineWidth(0.5);
  doc.line(rightX, rightY, rightX + colWidth, rightY);

  // Merchandise Rows Table
  const rightTablePriceX = rightX + colWidth - priceColW;
  doc.line(rightTablePriceX, rightY, rightTablePriceX, totalMerchY);

  measuredMerchRows.forEach((mRow) => {
    doc.setFont('helvetica', mRow.isBold ? 'bold' : (mRow.isItalic ? 'italic' : 'normal'));
    doc.setFontSize(mRow.isItalic ? 6 : 6.8);
    doc.setTextColor(mRow.isItalic ? 100 : 0);
    doc.text(mRow.wrapped, rightX + 4, rightY + 10);

    if (mRow.valWrapped && mRow.valWrapped.length > 0) {
      doc.setFont('helvetica', mRow.isBold || mRow.isBoldVal ? 'bold' : 'normal');
      doc.setFontSize(mRow.isBold || mRow.isBoldVal ? 6.8 : 6.4);
      doc.setTextColor(0);
      doc.text(mRow.valWrapped, rightX + colWidth - 4, rightY + 10, { align: 'right' });
    }

    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.5);
    doc.line(rightX, rightY + mRow.height, rightX + colWidth, rightY + mRow.height);
    rightY += mRow.height;
  });

  // Section II Totals (strictly positioned below all merchandise rows)
  doc.setDrawColor(...black);
  doc.setLineWidth(1);
  doc.line(rightX, totalMerchY, rightX + colWidth, totalMerchY);
  doc.line(rightTablePriceX, totalMerchY, rightTablePriceX, totalGuaranteedY);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(isEs ? 'TOTAL MERCANCÍA' : 'TOTAL MERCHANDISE', rightX + 4, totalMerchY + 11);
  doc.text(formatMoney(dynamicTotalMerchandise), rightX + colWidth - 4, totalMerchY + 11, { align: 'right' });

  // TOTAL GUARANTEED FUNERAL PRICE (Green Highlight Box) - Full Width across both columns
  doc.setFillColor(...lightGreenBg);
  doc.rect(margin, totalGuaranteedY, contentWidth, guaranteedRowH, 'F');
  doc.setDrawColor(...black);
  doc.line(margin, totalGuaranteedY, margin + contentWidth, totalGuaranteedY);
  doc.line(rightTablePriceX, totalGuaranteedY, rightTablePriceX, startGridY + colHeight);
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(isEs ? 'PRECIO FUNERARIO TOTAL GARANTIZADO' : 'TOTAL GUARANTEED FUNERAL PRICE', margin + 4, totalGuaranteedY + 11);
  doc.setFontSize(8);
  doc.text(formatMoney(dynamicTotalGuaranteed), margin + contentWidth - 4, totalGuaranteedY + 11, { align: 'right' });

  y = startGridY + colHeight + 8;

  // ================= 4. NON-GUARANTEED CASH ADVANCE ITEMS SECTION (DYNAMIC HEIGHT) =================
  const nonGColW = contentWidth / 2;
  const nonGHeaderH = 21;
  const nonGFooterH = 16;

  // Combine dynamic selected non-guaranteed add-ons and custom manual items, splitting Disposition Permit to right column
  const rawNonGuaranteedItems = [
    ...dynamicSelectedAddons.map(addon => {
      const aName = typeof addon === 'string'
        ? (isEs ? t(addon, 'es') : addon)
        : (getLocalizedText(addon, 'name', isEs ? 'es' : 'en') || addon.name || 'Add-on Item');
      const aPrice = typeof addon === 'object' ? Number(addon.totalPrice ?? addon.price ?? 0) : 0;
      const isIncluded = typeof addon === 'object' ? Boolean(addon.isIncluded) : false;
      return {
        name: aName,
        price: aPrice,
        isIncluded,
        isDispositionPermit: isDispositionPermitItem(addon),
      };
    }),
    ...customNonGuaranteedItems.map(it => ({
      ...it,
      isIncluded: false,
      isDispositionPermit: isDispositionPermitItem(it),
    }))
  ];

  const allNonGuaranteedItems = rawNonGuaranteedItems.filter(it => !it.isDispositionPermit);
  const rightDispositionItems = rawNonGuaranteedItems.filter(it => it.isDispositionPermit);

  // Measure left subcolumn rows (all non-guaranteed items except Disposition Permit)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const nonGItemMaxW = nonGColW - priceColW - 8;
  const measuredNonGItems = rawNonGuaranteedItems.length === 0
    ? [{
        name: isEs ? 'Ningún adicional no garantizado seleccionado' : 'No non-guaranteed add-ons selected',
        wrapped: [isEs ? 'Ningún adicional no garantizado seleccionado' : 'No non-guaranteed add-ons selected'],
        price: 0,
        isEmpty: true,
        height: 16,
      }]
    : allNonGuaranteedItems.map((it) => {
        const wrapped = doc.splitTextToSize(String(it.name || ''), nonGItemMaxW);
        const height = Math.max(15.5, wrapped.length * 8.5 + 7);
        return { ...it, wrapped, height };
      });

  // Measure right-column Disposition Permit rows (rendered directly below Sales Tax)
  const measuredRightDispositionItems = rightDispositionItems.map((it) => {
    const wrapped = doc.splitTextToSize(String(it.name || ''), nonGItemMaxW);
    const height = Math.max(15.5, wrapped.length * 8.5 + 7);
    return { ...it, wrapped, height };
  });

  // Build localized Sales Tax subtext and pre-measure wrapped lines so right subcolumn never overlaps
  const salesTaxSubtext = (() => {
    if (guaranteedAddonsTax > 0 && manualTax > 0) {
      return isEs
        ? `(incluye ${taxRatePercent}% sobre mercancía garantizada: ${formatMoney(guaranteedAddonsTax)} + ${formatMoney(manualTax)} de impuesto manual)`
        : `(includes ${taxRatePercent}% tax on guaranteed items: ${formatMoney(guaranteedAddonsTax)} + ${formatMoney(manualTax)} manual tax)`;
    }
    if (guaranteedAddonsTax > 0) {
      return isEs
        ? `(incluye ${taxRatePercent}% sobre mercancía garantizada: ${formatMoney(guaranteedAddonsTax)})`
        : `(includes ${taxRatePercent}% tax on guaranteed items: ${formatMoney(guaranteedAddonsTax)})`;
    }
    if (manualTax > 0) {
      return isEs
        ? `(incluye ${formatMoney(manualTax)} de impuesto manual)`
        : `(includes ${formatMoney(manualTax)} manual tax)`;
    }
    return '';
  })();

  let salesTaxSubtextWrapped = [];
  if (salesTaxSubtext) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.5);
    salesTaxSubtextWrapped = doc.splitTextToSize(salesTaxSubtext, nonGColW - priceColW - 8);
  }

  const leftNonGRowsH = measuredNonGItems.reduce((sum, it) => sum + it.height, 0);
  const salesTaxRowH = salesTaxSubtextWrapped.length > 0
    ? Math.max(22, 14 + salesTaxSubtextWrapped.length * 7 + 4)
    : 16;
  const rightDispositionH = measuredRightDispositionItems.reduce((sum, it) => sum + it.height, 0);
  const rightNonGRowsH = salesTaxRowH + rightDispositionH;
  const nonGInnerH = Math.max(32, leftNonGRowsH, rightNonGRowsH);
  const nonGBoxH = nonGHeaderH + nonGInnerH + nonGFooterH;

  // Page-overflow safeguard before drawing Non-Guaranteed section
  if (y + nonGBoxH > pageHeight - margin) {
    doc.addPage();
    y = margin;
  }

  doc.setDrawColor(...black);
  doc.setLineWidth(1);
  doc.rect(margin, y, contentWidth, nonGBoxH);

  // Section Header
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(
    isEs ? 'ANTICIPOS EN EFECTIVO NO GARANTIZADOS' : 'NON-GUARANTEED CASH ADVANCE ITEMS',
    pageWidth / 2,
    y + 9,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.5);
  doc.text(
    isEs
      ? 'USTED, EL COMPRADOR, DEBERÁ PAGAR EN EL MOMENTO DE LA NECESIDAD CUALQUIER CARGO ADICIONAL QUE RESULTE DEL AUMENTO DE PRECIOS PARA LOS SIGUIENTES SERVICIOS Y ARTÍCULOS PREACORDADOS:'
      : 'YOU, THE PURCHASER, WILL HAVE TO PAY, AT THE TIME OF NEED, ANY ADDITIONAL CHARGES RESULTING FROM PRICE INCREASES FOR THE FOLLOWING PREARRANGED SERVICES AND COMMODITIES:',
    pageWidth / 2,
    y + 17,
    { align: 'center' }
  );
  doc.line(margin, y + nonGHeaderH, margin + contentWidth, y + nonGHeaderH);

  // Subcolumns
  const nonGInnerY = y + nonGHeaderH;
  doc.line(margin + nonGColW, nonGInnerY, margin + nonGColW, nonGInnerY + nonGInnerH);

  // Left subcolumn: Step 5 Non-Guaranteed Addons & Custom Items
  doc.line(margin + nonGColW - priceColW, nonGInnerY, margin + nonGColW - priceColW, nonGInnerY + nonGInnerH);

  let nonGLeftY = nonGInnerY;
  measuredNonGItems.forEach((item, idx) => {
    if (item.isEmpty) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(6.5);
      doc.setTextColor(...mutedGray);
      doc.text(item.wrapped, margin + 4, nonGLeftY + 11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...black);
      doc.text('$0.00', margin + nonGColW - 4, nonGLeftY + 11, { align: 'right' });
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(...black);
      doc.text(item.wrapped, margin + 4, nonGLeftY + 10.5);
      doc.setFont('helvetica', 'bold');
      doc.text(formatCatalogPrice(item.price, item.isIncluded), margin + nonGColW - 4, nonGLeftY + 10.5, { align: 'right' });
    }

    if (idx < measuredNonGItems.length - 1) {
      doc.setDrawColor(...borderLight);
      doc.setLineWidth(0.5);
      doc.line(margin, nonGLeftY + item.height, margin + nonGColW, nonGLeftY + item.height);
    }
    nonGLeftY += item.height;
  });

  // Right subcolumn: Sales Tax
  const rightNonGX = margin + nonGColW;
  doc.setDrawColor(...black);
  doc.setLineWidth(1);
  doc.line(margin + contentWidth - priceColW, nonGInnerY, margin + contentWidth - priceColW, nonGInnerY + nonGInnerH);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(...black);
  doc.text(
    isEs ? `Impuesto sobre Ventas (${taxRatePercent}%)` : `Sales Tax (${taxRatePercent}%)`,
    rightNonGX + 4,
    nonGInnerY + (salesTaxSubtextWrapped.length > 0 ? 9 : 11)
  );
  doc.setFont('helvetica', 'bold');
  doc.text(formatMoney(dynamicSalesTax), margin + contentWidth - 4, nonGInnerY + 11, { align: 'right' });

  if (salesTaxSubtextWrapped.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.5);
    doc.setTextColor(...mutedGray);
    doc.text(
      salesTaxSubtextWrapped,
      rightNonGX + 4,
      nonGInnerY + 16
    );
    doc.setTextColor(...black);
  }

  // Right subcolumn below Sales Tax: Disposition Permit item(s)
  if (measuredRightDispositionItems.length > 0) {
    let nonGRightY = nonGInnerY + salesTaxRowH;
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.5);
    doc.line(rightNonGX, nonGRightY, margin + contentWidth, nonGRightY);

    measuredRightDispositionItems.forEach((item, idx) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(...black);
      doc.text(item.wrapped, rightNonGX + 4, nonGRightY + 10.5);
      doc.setFont('helvetica', 'bold');
      doc.text(formatCatalogPrice(item.price, item.isIncluded), margin + contentWidth - 4, nonGRightY + 10.5, { align: 'right' });

      if (idx < measuredRightDispositionItems.length - 1) {
        doc.setDrawColor(...borderLight);
        doc.setLineWidth(0.5);
        doc.line(rightNonGX, nonGRightY + item.height, margin + contentWidth, nonGRightY + item.height);
      }
      nonGRightY += item.height;
    });
  }

  // TOTAL NON-GUARANTEED CASH ADVANCE ITEMS Footer
  const nonGFooterY = nonGInnerY + nonGInnerH;
  doc.setDrawColor(...black);
  doc.setLineWidth(1);
  doc.line(margin, nonGFooterY, margin + contentWidth, nonGFooterY);
  doc.line(margin + contentWidth - priceColW, nonGFooterY, margin + contentWidth - priceColW, y + nonGBoxH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(
    isEs ? 'TOTAL ANTICIPOS EN EFECTIVO NO GARANTIZADOS' : 'TOTAL NON-GUARANTEED CASH ADVANCE ITEMS',
    margin + 4,
    nonGFooterY + 11
  );
  doc.text(formatMoney(dynamicTotalNonGuaranteed), margin + contentWidth - 4, nonGFooterY + 11, { align: 'right' });

  y += nonGBoxH + 8;

  // Page-overflow safeguard before Grand Total + Signature Block + Draft Notice (20 + 8 + 82 + 24 = 134pt)
  if (y + 134 > pageHeight - margin) {
    doc.addPage();
    y = margin;
  }

  // ================= 5. GRAND TOTAL BOX (THICK BORDER) =================
  doc.setDrawColor(...black);
  doc.setLineWidth(1.8);
  doc.rect(margin, y, contentWidth, 20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    isEs ? 'Total de Artículos Garantizados y No Garantizados' : 'Total Guaranteed and Non-Guaranteed Items',
    margin + 8,
    y + 14
  );
  doc.setFontSize(11);
  doc.text(formatMoney(dynamicGrandTotal), margin + contentWidth - 8, y + 14, { align: 'right' });

  y += 28;

  // ================= 6. DUAL SIGNATURE LINES BLOCK =================
  const sigColW = (contentWidth - 24) / 2;
  const sigLeftX = margin;
  const sigRightX = margin + sigColW + 24;

  // Left: Funeral Firm Representative
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text(isEs ? 'Nombre de la Funeraria' : 'Funeral Firm Name', sigLeftX, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(dynamicFirmName, sigLeftX, y + 10);
  doc.setLineWidth(0.6);
  doc.line(sigLeftX, y + 12, sigLeftX + sigColW, y + 12);

  doc.setFont('helvetica', 'bold');
  doc.text(isEs ? 'Dirección' : 'Address', sigLeftX, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(dynamicFirmAddress, sigLeftX, y + 32, { maxWidth: sigColW * 0.6 });
  doc.line(sigLeftX, y + 34, sigLeftX + sigColW * 0.6, y + 34);
  doc.setFont('helvetica', 'bold');
  doc.text(isEs ? 'Fecha' : 'Date', sigLeftX + sigColW * 0.65, y + 24);
  doc.line(sigLeftX + sigColW * 0.65, y + 34, sigLeftX + sigColW, y + 34);

  doc.text(isEs ? 'Teléfono' : 'Phone', sigLeftX, y + 46);
  doc.setFont('helvetica', 'normal');
  doc.text(dynamicFirmPhone, sigLeftX + 32, y + 46);
  doc.line(sigLeftX, y + 48, sigLeftX + sigColW, y + 48);

  doc.setFont('helvetica', 'bold');
  doc.text(isEs ? 'Representante de la Funeraria' : 'Funeral Firm Representative', sigLeftX, y + 60);
  doc.line(sigLeftX, y + 70, sigLeftX + sigColW, y + 70);

  // Right: Contract Beneficiary Signature
  doc.text(isEs ? 'Firma del Beneficiario del Contrato (Asegurado)' : "Contract Beneficiary's (Insured's) Signature", sigRightX, y);
  doc.line(sigRightX, y + 12, sigRightX + sigColW, y + 12);

  doc.text(isEs ? 'Dirección' : 'Address', sigRightX, y + 24);
  doc.line(sigRightX, y + 34, sigRightX + sigColW * 0.6, y + 34);
  doc.text(isEs ? 'Fecha' : 'Date', sigRightX + sigColW * 0.65, y + 24);
  doc.line(sigRightX + sigColW * 0.65, y + 34, sigRightX + sigColW, y + 34);

  doc.text(isEs ? 'Teléfono' : 'Phone', sigRightX, y + 46);
  doc.line(sigRightX, y + 48, sigRightX + sigColW * 0.45, y + 48);
  doc.text(isEs ? 'Nombre en Letra de Molde' : "Insured's Printed Name", sigRightX + sigColW * 0.5, y + 46);
  doc.line(sigRightX + sigColW * 0.5, y + 48, sigRightX + sigColW, y + 48);

  y += 82;

  // ================= 7. BOTTOM TAN DRAFT FSA NOTICE BOX =================
  doc.setFillColor(...tanBg);
  doc.setDrawColor(...tanBorder);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'FD');

  doc.setTextColor(...tanText);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text(
    isEs
      ? 'Borrador FSA: los precios de los paquetes y las asignaciones de servicios individuales deben revisarse con el FSA aprobado de la funeraria antes de su uso.'
      : 'Draft FSA: the package prices and individual service allocations must be reviewed against the approved funeral-home FSA before use.',
    margin + 8,
    y + 14,
    { maxWidth: contentWidth - 16 }
  );

  const safeName = dynamicFirmName.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `Statement_of_Funeral_Goods_${safeName}_${Date.now().toString().slice(-6)}.pdf`;
  try {
    doc.save(filename);
  } catch (e) {
    // node/test environment
  }
  return doc;
}
