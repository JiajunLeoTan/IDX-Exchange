-- Indexes for rets_property filter columns
-- Run: npm run db:indexes (from backend/)

CREATE INDEX idx_city ON rets_property (L_City);
CREATE INDEX idx_zip ON rets_property (L_Zip);
CREATE INDEX idx_price ON rets_property (L_SystemPrice);
CREATE INDEX idx_beds ON rets_property (L_Keyword2);
CREATE INDEX idx_baths ON rets_property (LM_Dec_3);
CREATE INDEX idx_city_price ON rets_property (L_City, L_SystemPrice);
