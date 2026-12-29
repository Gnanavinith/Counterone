/**
 * Calculate GST breakdown in integer paise.
 * Remainder on odd paise intra-state tax is assigned to SGST.
 */
export function calculateGst({
  amountPaise,
  gstRatePercent = 0,
  isInterState = false,
  isTaxInclusive = true,
}) {
  const amount = Math.max(0, Math.round(amountPaise || 0));
  const rate = Math.max(0, Number(gstRatePercent || 0));

  let taxablePaise;
  let totalTaxPaise;

  if (isTaxInclusive) {
    taxablePaise = Math.round((amount * 100) / (100 + rate));
    totalTaxPaise = amount - taxablePaise;
  } else {
    taxablePaise = amount;
    totalTaxPaise = Math.round((amount * rate) / 100);
  }

  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;

  if (isInterState) {
    igstPaise = totalTaxPaise;
  } else {
    cgstPaise = Math.floor(totalTaxPaise / 2);
    sgstPaise = totalTaxPaise - cgstPaise;
  }

  return {
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    totalTaxPaise,
    totalPaise: taxablePaise + totalTaxPaise,
  };
}

/**
 * Evaluate coupon/offer discount in integer paise.
 */
export function applyOffer(subtotalPaise, offer) {
  const subtotal = Math.max(0, Math.round(subtotalPaise || 0));
  if (!offer || !offer.isActive || subtotal === 0) return 0;

  const now = Date.now();
  if (offer.validFrom && new Date(offer.validFrom).getTime() > now) return 0;
  if (offer.validTo && new Date(offer.validTo).getTime() < now) return 0;
  if (offer.minPurchasePaise && subtotal < offer.minPurchasePaise) return 0;

  let discount = 0;
  if (offer.discountType === 'percent') {
    discount = Math.round((subtotal * Number(offer.discountValue || 0)) / 100);
  } else if (offer.discountType === 'flat') {
    discount = Math.round(Number(offer.discountValue || 0));
  }

  if (offer.maxDiscountPaise && offer.maxDiscountPaise > 0) {
    discount = Math.min(discount, Math.round(offer.maxDiscountPaise));
  }

  return Math.max(0, Math.min(discount, subtotal));
}

/**
 * Compute full invoice totals and per-line tax breakdowns in integer paise.
 */
export function calculateInvoiceTotals({
  items = [],
  billDiscountPaise = 0,
  isInterState = false,
  isTaxInclusive = true,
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

  // Distribute bill-level discount proportionally across line items.
  let remainingBillDiscount = clampedBillDiscount;
  let taxablePaise = 0;
  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;
  let totalTaxPaise = 0;

  const calculatedItems = lineBases.map((entry, idx) => {
    let allocatedBillDiscount = 0;
    if (clampedBillDiscount > 0 && subtotalAfterItemDiscounts > 0) {
      if (idx === lineBases.length - 1) {
        allocatedBillDiscount = remainingBillDiscount;
      } else {
        allocatedBillDiscount = Math.round(
          (clampedBillDiscount * entry.lineNet) / subtotalAfterItemDiscounts
        );
        allocatedBillDiscount = Math.min(allocatedBillDiscount, remainingBillDiscount);
        remainingBillDiscount -= allocatedBillDiscount;
      }
    }

    const netAfterAllDiscounts = Math.max(0, entry.lineNet - allocatedBillDiscount);
    const gst = calculateGst({
      amountPaise: netAfterAllDiscounts,
      gstRatePercent: entry.item.gstRatePercent ?? 5,
      isInterState,
      isTaxInclusive,
    });

    taxablePaise += gst.taxablePaise;
    cgstPaise += gst.cgstPaise;
    sgstPaise += gst.sgstPaise;
    igstPaise += gst.igstPaise;
    totalTaxPaise += gst.totalTaxPaise;

    return {
      ...entry.item,
      qty: entry.qty,
      unitPricePaise: entry.unitPricePaise,
      discountPaise: entry.lineDiscount,
      gstRatePercent: entry.item.gstRatePercent ?? 5,
      taxablePaise: gst.taxablePaise,
      totalTaxPaise: gst.totalTaxPaise,
      totalPaise: gst.totalPaise,
    };
  });

  const rawTotalPaise = taxablePaise + totalTaxPaise;
  const roundedPaise = Math.round(rawTotalPaise / 100) * 100;
  const roundOffPaise = roundedPaise - rawTotalPaise;
  const grandTotalPaise = rawTotalPaise + roundOffPaise;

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
