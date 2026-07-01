const request = require("supertest");

jest.mock("../src/db/pool", () => ({
  query: jest.fn(),
}));

const pool = require("../src/db/pool");
const app = require("../src/index");

const mockProperties = [
  { L_ListingID: "1", L_City: "Portland", L_SystemPrice: 350000, L_Keyword2: 3 },
  { L_ListingID: "2", L_City: "Portland", L_SystemPrice: 400000, L_Keyword2: 4 },
];

beforeEach(() => {
  jest.clearAllMocks();
});

describe("GET /api/health", () => {
  test("returns connected status when database is reachable", async () => {
    pool.query.mockResolvedValueOnce([[{ "1": 1 }]]);

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "connected" });
  });

  test("returns 500 when database is unreachable", async () => {
    pool.query.mockRejectedValueOnce(new Error("Connection refused"));

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(500);
    expect(response.body.database).toBe("disconnected");
  });
});

describe("GET /api/properties", () => {
  test("returns 20 properties by default with total count", async () => {
    const results = Array.from({ length: 20 }, (_, index) => ({
      L_ListingID: String(index + 1),
    }));

    pool.query
      .mockResolvedValueOnce([[{ total: 487 }]])
      .mockResolvedValueOnce([results]);

    const response = await request(app).get("/api/properties");

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(487);
    expect(response.body.limit).toBe(20);
    expect(response.body.offset).toBe(0);
    expect(response.body.results).toHaveLength(20);
  });

  test("supports pagination with limit and offset", async () => {
    const results = Array.from({ length: 10 }, (_, index) => ({
      L_ListingID: String(index + 21),
    }));

    pool.query
      .mockResolvedValueOnce([[{ total: 100 }]])
      .mockResolvedValueOnce([results]);

    const response = await request(app).get("/api/properties?limit=10&offset=20");

    expect(response.status).toBe(200);
    expect(response.body.limit).toBe(10);
    expect(response.body.offset).toBe(20);
    expect(response.body.results).toHaveLength(10);

    const selectCall = pool.query.mock.calls[1];
    expect(selectCall[1]).toEqual([10, 20]);
  });

  test("filters by city", async () => {
    pool.query
      .mockResolvedValueOnce([[{ total: 2 }]])
      .mockResolvedValueOnce([mockProperties]);

    const response = await request(app).get("/api/properties?city=Portland");

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(2);

    const countCall = pool.query.mock.calls[0];
    expect(countCall[0]).toContain("LOWER(TRIM(L_City)) = LOWER(TRIM(?))");
    expect(countCall[1]).toEqual(["Portland"]);
  });

  test("combines multiple filters", async () => {
    pool.query
      .mockResolvedValueOnce([[{ total: 1 }]])
      .mockResolvedValueOnce([[mockProperties[0]]]);

    const response = await request(app).get(
      "/api/properties?city=Portland&minPrice=300000&beds=3"
    );

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(1);

    const countCall = pool.query.mock.calls[0];
    const selectCall = pool.query.mock.calls[1];

    expect(countCall[1]).toEqual(["Portland", 300000, 3]);
    expect(selectCall[1]).toEqual(["Portland", 300000, 3, 20, 0]);
  });

  test("returns correct total when minPrice and beds are combined", async () => {
    pool.query
      .mockResolvedValueOnce([[{ total: 5 }]])
      .mockResolvedValueOnce([mockProperties]);

    const response = await request(app).get(
      "/api/properties?minPrice=300000&beds=3"
    );

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(5);

    const countCall = pool.query.mock.calls[0];
    const selectCall = pool.query.mock.calls[1];

    expect(countCall[0]).toContain("L_SystemPrice >= ?");
    expect(countCall[0]).toContain("L_Keyword2 >= ?");
    expect(countCall[1]).toEqual([300000, 3]);
    expect(selectCall[1]).toEqual([300000, 3, 20, 0]);
  });

  test("returns 400 for invalid minPrice", async () => {
    const response = await request(app).get("/api/properties?minPrice=abc");

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("minPrice");
  });

  test("returns 400 for limit of 0", async () => {
    const response = await request(app).get("/api/properties?limit=0");

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("limit");
  });

  test("returns 400 for limit over 100", async () => {
    const response = await request(app).get("/api/properties?limit=200");

    expect(response.status).toBe(400);
    expect(response.body.error).toContain("limit");
  });
});
