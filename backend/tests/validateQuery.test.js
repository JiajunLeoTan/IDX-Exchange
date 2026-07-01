const { validatePropertiesQuery } = require("../src/utils/validateQuery");
const { buildWhereClause } = require("../src/services/propertyService");

describe("validatePropertiesQuery", () => {
  test("applies default limit and offset", () => {
    const result = validatePropertiesQuery({});
    expect(result.error).toBeUndefined();
    expect(result.filters.limit).toBe(20);
    expect(result.filters.offset).toBe(0);
  });

  test("rejects invalid minPrice", () => {
    const result = validatePropertiesQuery({ minPrice: "abc" });
    expect(result.error).toContain("minPrice must be a valid positive number");
  });

  test("rejects limit of 0", () => {
    const result = validatePropertiesQuery({ limit: "0" });
    expect(result.error).toContain("limit must be between 1 and 100");
  });

  test("rejects limit over 100", () => {
    const result = validatePropertiesQuery({ limit: "200" });
    expect(result.error).toContain("limit must be between 1 and 100");
  });

  test("rejects negative offset", () => {
    const result = validatePropertiesQuery({ offset: "-1" });
    expect(result.error).toContain("offset must be a valid non-negative integer");
  });

  test("accepts valid filters", () => {
    const result = validatePropertiesQuery({
      city: "Portland",
      minPrice: "300000",
      beds: "3",
      limit: "10",
      offset: "20",
    });

    expect(result.error).toBeUndefined();
    expect(result.filters).toEqual({
      city: "Portland",
      zipcode: undefined,
      minPrice: 300000,
      maxPrice: undefined,
      beds: 3,
      baths: undefined,
      limit: 10,
      offset: 20,
    });
  });
});

describe("buildWhereClause", () => {
  test("builds conditions for minPrice and beds without value misalignment", () => {
    const filters = {
      minPrice: 300000,
      beds: 3,
      limit: 20,
      offset: 0,
    };

    const { whereClause, values } = buildWhereClause(filters);

    expect(whereClause).toBe(
      "WHERE L_SystemPrice >= ? AND L_Keyword2 >= ?"
    );
    expect(values).toEqual([300000, 3]);
  });

  test("uses separate placeholder values for count and select queries", () => {
    const filters = {
      city: "Portland",
      minPrice: 300000,
      beds: 3,
      limit: 10,
      offset: 20,
    };

    const { whereClause, values } = buildWhereClause(filters);

    const countSql = `SELECT COUNT(*) AS total FROM rets_property ${whereClause}`;
    const selectSql = `SELECT * FROM rets_property ${whereClause} LIMIT ? OFFSET ?`;
    const selectValues = [...values, filters.limit, filters.offset];

    expect(countSql).toBe(
      "SELECT COUNT(*) AS total FROM rets_property WHERE LOWER(TRIM(L_City)) = LOWER(TRIM(?)) AND L_SystemPrice >= ? AND L_Keyword2 >= ?"
    );
    expect(values).toEqual(["Portland", 300000, 3]);
    expect(selectValues).toEqual(["Portland", 300000, 3, 10, 20]);
    expect(selectValues.length).toBe(values.length + 2);
  });
});
