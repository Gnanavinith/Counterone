import { BusinessSettings } from './settings.model.js';

export async function getSettings(businessId) {
  let settings = await BusinessSettings.findOne({ businessId });
  if (!settings) {
    settings = await BusinessSettings.create({ businessId });
  }
  return settings.toJSON();
}

export async function updateSettings(businessId, updates) {
  const settings = await BusinessSettings.findOneAndUpdate(
    { businessId },
    { $set: updates },
    { new: true, upsert: true, runValidators: true }
  );
  return settings.toJSON();
}

/**
 * Resolve GST rate from BusinessSettings rules by category, HSN code, and actual price slab.
 * Category + HSN rules take precedence over category wildcard, then unscoped HSN, then wildcard ('*').
 */
export function resolveGstRatePercent(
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
    const catHsnMatch = rules.find(
      (r) =>
        String(r.categoryId || '') === cleanCategoryId &&
        r.hsnCode !== '*' &&
        cleanHsn.startsWith(r.hsnCode) &&
        matchesSlab(r)
    );
    if (catHsnMatch) return catHsnMatch.gstRatePercent;
  }

  if (cleanCategoryId) {
    const catWildcardMatch = rules.find(
      (r) =>
        String(r.categoryId || '') === cleanCategoryId &&
        r.hsnCode === '*' &&
        matchesSlab(r)
    );
    if (catWildcardMatch) return catWildcardMatch.gstRatePercent;
  }

  if (cleanHsn) {
    const exactMatch = rules.find(
      (r) => !r.categoryId && r.hsnCode !== '*' && cleanHsn.startsWith(r.hsnCode) && matchesSlab(r)
    );
    if (exactMatch) return exactMatch.gstRatePercent;
  }

  const wildcardMatch = rules.find(
    (r) => !r.categoryId && r.hsnCode === '*' && matchesSlab(r)
  );
  if (wildcardMatch) return wildcardMatch.gstRatePercent;

  return settings?.defaultGstRatePercent ?? 5;
}
