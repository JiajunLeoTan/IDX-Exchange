const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function parsePositiveNumber(value, fieldName) {
  if (value === undefined || value === "") {
    return { value: undefined };
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: `${fieldName} must be a valid positive number` };
  }

  return { value: parsed };
}

function parsePositiveInteger(value, fieldName) {
  if (value === undefined || value === "") {
    return { value: undefined };
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    return { error: `${fieldName} must be a valid non-negative integer` };
  }

  return { value: parsed };
}

function parseNonEmptyString(value, fieldName) {
  if (value === undefined || value === "") {
    return { value: undefined };
  }

  const trimmed = String(value).trim();
  if (!trimmed) {
    return { error: `${fieldName} must be a non-empty string` };
  }

  return { value: trimmed };
}

function validatePropertiesQuery(query) {
  const errors = [];
  const filters = {};

  const limitResult = parsePositiveInteger(query.limit ?? DEFAULT_LIMIT, "limit");
  if (limitResult.error) {
    errors.push(limitResult.error);
  } else if (limitResult.value < 1 || limitResult.value > MAX_LIMIT) {
    errors.push(`limit must be between 1 and ${MAX_LIMIT}`);
  } else {
    filters.limit = limitResult.value;
  }

  const offsetResult = parsePositiveInteger(query.offset ?? 0, "offset");
  if (offsetResult.error) {
    errors.push(offsetResult.error);
  } else {
    filters.offset = offsetResult.value;
  }

  const cityResult = parseNonEmptyString(query.city, "city");
  if (cityResult.error) {
    errors.push(cityResult.error);
  } else {
    filters.city = cityResult.value;
  }

  const zipcodeResult = parseNonEmptyString(query.zipcode, "zipcode");
  if (zipcodeResult.error) {
    errors.push(zipcodeResult.error);
  } else {
    filters.zipcode = zipcodeResult.value;
  }

  const minPriceResult = parsePositiveNumber(query.minPrice, "minPrice");
  if (minPriceResult.error) {
    errors.push(minPriceResult.error);
  } else {
    filters.minPrice = minPriceResult.value;
  }

  const maxPriceResult = parsePositiveNumber(query.maxPrice, "maxPrice");
  if (maxPriceResult.error) {
    errors.push(maxPriceResult.error);
  } else {
    filters.maxPrice = maxPriceResult.value;
  }

  const bedsResult = parsePositiveNumber(query.beds, "beds");
  if (bedsResult.error) {
    errors.push(bedsResult.error);
  } else {
    filters.beds = bedsResult.value;
  }

  const bathsResult = parsePositiveNumber(query.baths, "baths");
  if (bathsResult.error) {
    errors.push(bathsResult.error);
  } else {
    filters.baths = bathsResult.value;
  }

  if (
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice
  ) {
    errors.push("minPrice cannot be greater than maxPrice");
  }

  if (errors.length > 0) {
    return { error: errors.join("; ") };
  }

  return { filters };
}

module.exports = {
  validatePropertiesQuery,
  DEFAULT_LIMIT,
  MAX_LIMIT,
};
