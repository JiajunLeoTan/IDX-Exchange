function buildWhereClause(filters) {
  const conditions = [];
  const values = [];

  if (filters.city !== undefined) {
    conditions.push("LOWER(TRIM(L_City)) = LOWER(TRIM(?))");
    values.push(filters.city);
  }

  if (filters.zipcode !== undefined) {
    conditions.push("L_Zip = ?");
    values.push(filters.zipcode);
  }

  if (filters.minPrice !== undefined) {
    conditions.push("L_SystemPrice >= ?");
    values.push(filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    conditions.push("L_SystemPrice <= ?");
    values.push(filters.maxPrice);
  }

  if (filters.beds !== undefined) {
    conditions.push("L_Keyword2 >= ?");
    values.push(filters.beds);
  }

  if (filters.baths !== undefined) {
    conditions.push("LM_Dec_3 >= ?");
    values.push(filters.baths);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  return { whereClause, values };
}

async function getProperties(pool, filters) {
  const { whereClause, values } = buildWhereClause(filters);

  const countSql = `SELECT COUNT(*) AS total FROM rets_property ${whereClause}`;
  const [countRows] = await pool.query(countSql, values);
  const total = countRows[0].total;

  const selectSql = `SELECT * FROM rets_property ${whereClause} LIMIT ? OFFSET ?`;
  const selectValues = [...values, filters.limit, filters.offset];
  const [results] = await pool.query(selectSql, selectValues);

  return {
    total,
    limit: filters.limit,
    offset: filters.offset,
    results,
  };
}

module.exports = {
  buildWhereClause,
  getProperties,
};
