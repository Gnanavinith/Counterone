export function resolveGstRate(
  settings,
  { categoryId = '', hsnCode = '', unitPricePaise = 0 } = {}
) {
  const rules = Array.isArray(settings?.gstRules) ? settings.gstRules : [];
  const price = Math.max(0, Math.round(unitPricePaise || 0));
  const cleanHsn = String(hsnCode || '').trim();
  const cleanCategoryId = String(categoryId || '').trim();

  const matchesSlab = (rule) =>
    price >= (rule.minPaise || 0) &&
    (rule.maxPaise === null || rule.maxPaise === undefined || price <= rule.maxPaise);

  if (cleanCategoryId && cleanHsn) {
    const catHsn = rules.find(
      (r) =>
        String(r.categoryId || '') === cleanCategoryId &&
        r.hsnCode !== '*' &&
        cleanHsn.startsWith(r.hsnCode) &&
        matchesSlab(r)
    );
    if (catHsn) return catHsn.gstRatePercent;
  }

  if (cleanCategoryId) {
    const catWild = rules.find(
      (r) =>
        String(r.categoryId || '') === cleanCategoryId &&
        r.hsnCode === '*' &&
        matchesSlab(r)
    );
    if (catWild) return catWild.gstRatePercent;
  }

  if (cleanHsn) {
    const exact = rules.find(
      (r) => !r.categoryId && r.hsnCode !== '*' && cleanHsn.startsWith(r.hsnCode) && matchesSlab(r)
    );
    if (exact) return exact.gstRatePercent;
  }

  const wildcard = rules.find((r) => !r.categoryId && r.hsnCode === '*' && matchesSlab(r));
  if (wildcard) return wildcard.gstRatePercent;

  return settings?.defaultGstRatePercent ?? 5;
}

export function calculateBillPreview({
  items = [],
  billDiscountPaise = 0,
  isInterState = false,
  isTaxInclusive = true,
  settings = null,
}) {
  let grossPaise = 0;
  let itemDiscountPaise = 0;

  const lineBases = items.map((item) => {
    const qty = Math.max(0, Math.round(item.qty || 0));
    const unitPricePaise = Math.max(0, Math.round(item.unitPricePaise || 0));
    const lineGross = qty * unitPricePaise;
    const lineDiscount = Math.min(
      lineGross,
      Math.max(0, Math.round(item.discountPaise || 0))
    );
    const lineNet = lineGross - lineDiscount;
    grossPaise += lineGross;
    itemDiscountPaise += lineDiscount;
    return { item, qty, unitPricePaise, lineDiscount, lineNet };
  });

  const subtotalAfterItemDiscounts = grossPaise - itemDiscountPaise;
  const clampedBillDiscount = Math.min(
    subtotalAfterItemDiscounts,
    Math.max(0, Math.round(billDiscountPaise || 0))
  );

  let remaining = clampedBillDiscount;
  let taxablePaise = 0;
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;
  let totalTaxPaise = 0;

  const calculatedItems = lineBases.map((entry, idx) => {
    let allocated = 0;
    if (clampedBillDiscount > 0 && subtotalAfterItemDiscounts > 0) {
      if (idx === lineBases.length - 1) {
        allocated = remaining;
      } else {
        allocated = Math.round(
          (clampedBillDiscount * entry.lineNet) / subtotalAfterItemDiscounts
        );
        allocated = Math.min(allocated, remaining);
        remaining -= allocated;
      }
    }

    const net = Math.max(0, entry.lineNet - allocated);
    const actualUnitPricePaise = entry.qty > 0 ? Math.round(net / entry.qty) : entry.unitPricePaise;
    const rate = resolveGstRate(settings, {
      categoryId: entry.item.categoryId || '',
      hsnCode: entry.item.hsnCode,
      unitPricePaise: actualUnitPricePaise,
    });

    let lineTaxable;
    let lineTax;
    if (isTaxInclusive) {
      lineTaxable = Math.round((net * 100) / (100 + rate));
      lineTax = net - lineTaxable;
    } else {
      lineTaxable = net;
      lineTax = Math.round((net * rate) / 100);
    }

    if (isInterState) {
      igstPaise += lineTax;
    } else {
      const half = Math.floor(lineTax / 2);
      cgstPaise += half;
      sgstPaise += lineTax - half;
    }

    taxablePaise += lineTaxable;
    totalTaxPaise += lineTax;

    return {
      ...entry.item,
      gstRatePercent: rate,
      taxablePaise: lineTaxable,
      totalTaxPaise: lineTax,
      totalPaise: lineTaxable + lineTax,
    };
  });

  const rawTotal = taxablePaise + totalTaxPaise;
  const roundedTotal = Math.round(rawTotal / 100) * 100;
  const roundOffPaise = roundedTotal - rawTotal;
  const grandTotalPaise = rawTotal + roundOffPaise;

  return {
    grossPaise,
    itemDiscountPaise,
    billDiscountPaise: clampedBillDiscount,
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    totalTaxPaise,
    roundOffPaise,
    grandTotalPaise,
    items: calculatedItems,
  };
}
