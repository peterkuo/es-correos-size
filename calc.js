'use strict';

// Pure Correos (Spain) domestic size, volumetric weight & tariff calculation engine.
// Covers Peninsula & Balearic retail office tariffs (PVP with IVA included, 2025 & 2026).

const SERVICES = ['carta_ord', 'carta_cert', 'paq_std', 'paq_prem'];

const PRESETS = Object.freeze({
  dl: { lengthCm: 22, widthCm: 11, heightCm: 0.4, weightGrams: 18, service: 'carta_ord' },
  c4: { lengthCm: 32.4, widthCm: 22.9, heightCm: 1.5, weightGrams: 180, service: 'carta_cert' },
  box_m: { lengthCm: 35, widthCm: 25, heightCm: 20, weightGrams: 2200, service: 'paq_std' },
  box_l: { lengthCm: 60, widthCm: 50, heightCm: 45, weightGrams: 4000, service: 'paq_prem' }
});

// Official retail PVP (EUR, IVA included) for domestic Peninsula/Balearic shipments.
const TARIFFS = Object.freeze({
  '2026': {
    carta_ord: [
      { maxGrams: 20, normalizedOnly: true, price: 0.96, tier: '<=20g-norm' },
      { maxGrams: 50, price: 1.15, tier: '20-50g' },
      { maxGrams: 100, price: 1.75, tier: '50-100g' },
      { maxGrams: 500, price: 3.70, tier: '100-500g' },
      { maxGrams: 1000, price: 6.90, tier: '500-1000g' },
      { maxGrams: 2000, price: 7.45, tier: '1000-2000g' }
    ],
    carta_cert: [
      { maxGrams: 20, normalizedOnly: true, price: 5.74, tier: '<=20g-norm' },
      { maxGrams: 50, price: 5.93, tier: '20-50g' },
      { maxGrams: 100, price: 6.53, tier: '50-100g' },
      { maxGrams: 500, price: 8.48, tier: '100-500g' },
      { maxGrams: 1000, price: 11.68, tier: '500-1000g' },
      { maxGrams: 2000, price: 12.23, tier: '1000-2000g' }
    ],
    paq_std: [
      { maxKg: 1, price: 13.65, tier: '<=1kg' },
      { maxKg: 5, price: 17.10, tier: '1-5kg' },
      { maxKg: 10, price: 22.95, tier: '5-10kg' },
      { maxKg: 15, price: 27.81, tier: '10-15kg' },
      { maxKg: 20, price: 33.65, tier: '15-20kg' },
      { maxKg: 25, price: 39.00, tier: '20-25kg' },
      { maxKg: 30, price: 44.27, tier: '25-30kg' }
    ],
    paq_prem: [
      { maxKg: 1, price: 15.35, tier: '<=1kg' },
      { maxKg: 5, price: 18.90, tier: '1-5kg' },
      { maxKg: 10, price: 24.74, tier: '5-10kg' },
      { maxKg: 15, price: 29.45, tier: '10-15kg' },
      { maxKg: 20, price: 35.90, tier: '15-20kg' },
      { maxKg: 25, price: 42.50, tier: '20-25kg' },
      { maxKg: 30, price: 48.90, tier: '25-30kg' }
    ]
  },
  '2025': {
    carta_ord: [
      { maxGrams: 20, normalizedOnly: true, price: 0.89, tier: '<=20g-norm' },
      { maxGrams: 50, price: 1.03, tier: '20-50g' },
      { maxGrams: 100, price: 1.60, tier: '50-100g' },
      { maxGrams: 500, price: 3.10, tier: '100-500g' },
      { maxGrams: 1000, price: 6.25, tier: '500-1000g' },
      { maxGrams: 2000, price: 6.70, tier: '1000-2000g' }
    ],
    carta_cert: [
      { maxGrams: 20, normalizedOnly: true, price: 5.29, tier: '<=20g-norm' },
      { maxGrams: 50, price: 5.43, tier: '20-50g' },
      { maxGrams: 100, price: 6.00, tier: '50-100g' },
      { maxGrams: 500, price: 7.50, tier: '100-500g' },
      { maxGrams: 1000, price: 10.65, tier: '500-1000g' },
      { maxGrams: 2000, price: 11.10, tier: '1000-2000g' }
    ],
    paq_std: [
      { maxKg: 1, price: 13.65, tier: '<=1kg' },
      { maxKg: 5, price: 17.10, tier: '1-5kg' },
      { maxKg: 10, price: 22.95, tier: '5-10kg' },
      { maxKg: 15, price: 27.81, tier: '10-15kg' },
      { maxKg: 20, price: 33.65, tier: '15-20kg' },
      { maxKg: 25, price: 39.00, tier: '20-25kg' },
      { maxKg: 30, price: 44.27, tier: '25-30kg' }
    ],
    paq_prem: [
      { maxKg: 1, price: 15.35, tier: '<=1kg' },
      { maxKg: 5, price: 18.90, tier: '1-5kg' },
      { maxKg: 10, price: 24.74, tier: '5-10kg' },
      { maxKg: 15, price: 29.45, tier: '10-15kg' },
      { maxKg: 20, price: 35.90, tier: '15-20kg' },
      { maxKg: 25, price: 42.50, tier: '20-25kg' },
      { maxKg: 30, price: 48.90, tier: '25-30kg' }
    ]
  }
});

const EXTRA_SURCHARGE = 1.35; // Correos Máximo Extra (~35% surcharge when 210 < L+W+H <= 270 or 120 < maxSide <= 170)

function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const lengthCm = Math.round(clamp(input.lengthCm ?? 35, 0.1, 300) * 10) / 10;
  const widthCm = Math.round(clamp(input.widthCm ?? 25, 0.1, 300) * 10) / 10;
  const heightCm = Math.round(clamp(input.heightCm ?? 20, 0.1, 300) * 10) / 10;
  const weightGrams = Math.round(clamp(input.weightGrams ?? 2200, 1, 100000));
  const service = SERVICES.includes(input.service) ? input.service : 'paq_std';
  const tariffYear = input.tariffYear === '2025' ? '2025' : '2026';
  const weightUnit = input.weightUnit === 'g' ? 'g' : 'kg';
  return { lengthCm, widthCm, heightCm, weightGrams, service, tariffYear, weightUnit };
}

function measurePackage(config) {
  const c = normalizeConfig(config);
  const sides = [c.lengthCm, c.widthCm, c.heightCm].sort((a, b) => b - a);
  const [maxSideCm, midSideCm, minSideCm] = sides;
  const sumCm = Math.round((c.lengthCm + c.widthCm + c.heightCm) * 10) / 10;
  const volumeCm3 = c.lengthCm * c.widthCm * c.heightCm;
  const volumetricKg = Math.round((volumeCm3 / 6000) * 1000) / 1000;
  const actualKg = Math.round((c.weightGrams / 1000) * 1000) / 1000;
  // Normalized letter: rectangular 14-23.5 x 9-12 cm, <= 0.5 cm thick, <= 20 g
  const isNormalized =
    maxSideCm >= 14 && maxSideCm <= 23.5 &&
    midSideCm >= 9 && midSideCm <= 12 &&
    minSideCm <= 0.5 &&
    c.weightGrams <= 20;
  return {
    ...c,
    maxSideCm,
    midSideCm,
    minSideCm,
    sumCm,
    volumeCm3,
    volumetricKg,
    actualKg,
    isNormalized
  };
}

function lookupPaqPrice(table, billedKg, service) {
  for (const row of table) {
    if (billedKg <= row.maxKg) return { price: row.price, tier: row.tier, volumetricBandExceeded: false };
  }
  // Volumetric weight between 30 kg and 60 kg (official volumetric cap is 60 kg while actual weight <= 30 kg)
  const last = table[table.length - 1];
  const extraSteps = Math.ceil((billedKg - 30) / 5);
  const stepRate = service === 'paq_prem' ? 6.40 : 5.30;
  return {
    price: Math.round((last.price + extraSteps * stepRate) * 100) / 100,
    tier: '30-60kg-vol',
    volumetricBandExceeded: true
  };
}

function evaluateService(service, config) {
  const m = measurePackage({ ...config, service });
  const yearTable = TARIFFS[m.tariffYear][service];
  const isCarta = service === 'carta_ord' || service === 'carta_cert';

  if (isCarta) {
    const meetsMin = m.maxSideCm >= 14 && m.midSideCm >= 9;
    const issues = [];
    if (!meetsMin) issues.push('belowMinCarta');
    if (m.sumCm > 90) issues.push('sumOver90');
    if (m.maxSideCm > 60) issues.push('sideOver60');
    if (m.weightGrams > 2000) issues.push('weightOver2kg');

    if (issues.length > 0) {
      return {
        service,
        status: 'over',
        price: null,
        basePrice: null,
        extraSurcharge: false,
        tier: null,
        billedKg: m.actualKg,
        volumetricApplied: false,
        sumLimitCm: 90,
        sumExtraCm: 90,
        sideLimitCm: 60,
        sideExtraCm: 60,
        maxWeightKg: 2,
        issues,
        isNormalized: m.isNormalized,
        nonNormalizedReason: false,
        metrics: m
      };
    }

    let chosen = null;
    for (const row of yearTable) {
      if (row.normalizedOnly) {
        if (m.isNormalized) { chosen = row; break; }
      } else if (m.weightGrams <= row.maxGrams) {
        chosen = row;
        break;
      }
    }

    const nonNormalizedDowngrade = m.weightGrams <= 20 && !m.isNormalized;
    return {
      service,
      status: nonNormalizedDowngrade ? 'warn' : 'ok',
      price: chosen.price,
      basePrice: chosen.price,
      extraSurcharge: false,
      tier: chosen.tier,
      billedKg: m.actualKg,
      volumetricApplied: false,
      sumLimitCm: 90,
      sumExtraCm: 90,
      sideLimitCm: 60,
      sideExtraCm: 60,
      maxWeightKg: 2,
      issues: [],
      isNormalized: m.isNormalized,
      nonNormalizedReason: nonNormalizedDowngrade,
      metrics: m
    };
  }

  // Paq Estándar / Paq Premium
  const meetsMin = m.maxSideCm >= 14.5 && m.midSideCm >= 10;
  const fitsStandard = m.sumCm <= 210 && m.maxSideCm <= 120;
  const fitsExtra = m.sumCm <= 270 && m.maxSideCm <= 170;
  const issues = [];
  if (!meetsMin) issues.push('belowMinPaq');
  if (m.sumCm > 270) issues.push('sumOver270');
  else if (m.sumCm > 210) issues.push('sumOver210');
  if (m.maxSideCm > 170) issues.push('sideOver170');
  else if (m.maxSideCm > 120) issues.push('sideOver120');
  if (m.actualKg > 30) issues.push('weightOver30kg');
  if (m.volumetricKg > 60) issues.push('volOver60kg');

  const billedKg = Math.max(m.actualKg, m.volumetricKg);
  const volumetricApplied = m.volumetricKg > m.actualKg;

  if (!meetsMin || !fitsExtra || m.actualKg > 30 || m.volumetricKg > 60) {
    return {
      service,
      status: 'over',
      price: null,
      basePrice: null,
      extraSurcharge: false,
      tier: null,
      billedKg,
      volumetricApplied,
      sumLimitCm: 210,
      sumExtraCm: 270,
      sideLimitCm: 120,
      sideExtraCm: 170,
      maxWeightKg: 30,
      issues,
      isNormalized: false,
      nonNormalizedReason: false,
      metrics: m
    };
  }

  const lookup = lookupPaqPrice(yearTable, billedKg, service);
  const extraSurcharge = !fitsStandard;
  const finalPrice = extraSurcharge
    ? Math.round(lookup.price * EXTRA_SURCHARGE * 100) / 100
    : lookup.price;

  return {
    service,
    status: extraSurcharge ? 'extra' : 'ok',
    price: finalPrice,
    basePrice: lookup.price,
    extraSurcharge,
    tier: lookup.tier,
    volumetricBandExceeded: lookup.volumetricBandExceeded,
    billedKg,
    volumetricApplied,
    sumLimitCm: 210,
    sumExtraCm: 270,
    sideLimitCm: 120,
    sideExtraCm: 170,
    maxWeightKg: 30,
    issues,
    isNormalized: false,
    nonNormalizedReason: false,
    metrics: m
  };
}

function evaluateAll(config) {
  const c = normalizeConfig(config);
  const active = evaluateService(c.service, c);
  const all = SERVICES.map(svc => evaluateService(svc, c));
  const eligible = all.filter(r => r.price !== null).sort((a, b) => a.price - b.price);
  return {
    config: c,
    active,
    all,
    cheapestEligible: eligible[0] || null
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    SERVICES,
    PRESETS,
    TARIFFS,
    EXTRA_SURCHARGE,
    normalizeConfig,
    measurePackage,
    evaluateService,
    evaluateAll
  };
}
