const fs = require("node:fs");
const path = require("node:path");
const XLSX = require("xlsx");

const exportPath = process.argv[2];
if (!exportPath) {
  throw new Error("Usage: node scripts/audit_catalog_master_sheet.cjs <catalog-export.json>");
}

const workbookPath = path.resolve("Database/Efforts_Engineers_Parts_Photo_Master_Sheet.xlsx");
const catalogPath = path.resolve(exportPath);
const workbook = XLSX.readFile(workbookPath);
const sheetRows = (name) => XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: null });
const photoRows = sheetRows("Master_Photo_Sheet");
const seriesRows = sheetRows("Series");
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const products = catalog.products || [];

const normalizeText = (value) => String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
const cleanModelList = (value) => String(value || "")
  .replace(/\s*\((?!other\b)[^)]*\bto add\b[^)]*\)/gi, "")
  .split(",")
  .map((part) => part.trim())
  .filter((part) => part && !/\bto add\b/i.test(part))
  .map(normalizeText)
  .sort();
const keyOf = (row) => [row.Brand ?? row.brand, row.Series ?? row.series, row["Part Category"] ?? row.category]
  .map(normalizeText)
  .join("\u0000");

const masterByKey = new Map();
const duplicateMasterKeys = [];
for (const row of photoRows) {
  const key = keyOf(row);
  if (masterByKey.has(key)) duplicateMasterKeys.push(key);
  masterByKey.set(key, row);
}

const catalogByKey = new Map(products.map((row) => [keyOf(row), row]));
const missingFromCatalog = photoRows
  .filter((row) => !catalogByKey.has(keyOf(row)))
  .map((row) => ({ brand: row.Brand, series: row.Series, category: row["Part Category"], photoId: row["Photo ID"] }));
const extraInCatalog = products
  .filter((row) => !masterByKey.has(keyOf(row)))
  .map((row) => ({ brand: row.brand, series: row.series, category: row.category, name: row.name, id: row.id }));
const mismatches = [];

for (const [key, master] of masterByKey) {
  const product = catalogByKey.get(key);
  if (!product) continue;
  const fields = [
    ["brand", master.Brand, product.brand],
    ["series", master.Series, product.series],
    ["category", master["Part Category"], product.category],
    ["part_number", master["Part Number"], product.part_number],
    ["material_size", master["Material / Size"], product.material_size],
  ];
  for (const [field, expected, actual] of fields) {
    if (normalizeText(expected) !== normalizeText(actual)) {
      mismatches.push({ photoId: master["Photo ID"], field, expected, actual });
    }
  }
  const expectedModels = cleanModelList(master["Compatible Models"]);
  const actualModels = cleanModelList(product.compatible_models);
  if (JSON.stringify(expectedModels) !== JSON.stringify(actualModels)) {
    mismatches.push({
      photoId: master["Photo ID"],
      field: "compatible_models",
      expected: master["Compatible Models"],
      actual: product.compatible_models,
    });
  }
}

let seed = 0x5eed;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0x100000000;
};
const matchedProducts = products.filter((row) => masterByKey.has(keyOf(row)));
const sample = [...matchedProducts].sort(() => random() - 0.5).slice(0, Math.min(20, matchedProducts.length));
const sampleMismatches = sample.flatMap((product) => {
  const master = masterByKey.get(keyOf(product));
  if (!master) return [{ id: product.id, field: "master_row", actual: keyOf(product) }];
  const expected = cleanModelList(master["Compatible Models"]);
  const actual = cleanModelList(product.compatible_models);
  return JSON.stringify(expected) === JSON.stringify(actual)
    ? []
    : [{ key: keyOf(product), photoId: master["Photo ID"], field: "compatible_models", expected: master["Compatible Models"], actual: product.compatible_models }];
});
const sampleMismatchKeys = new Set(sampleMismatches.map(({ key }) => key));

const masterPairs = new Set(seriesRows.map((row) => `${normalizeText(row.Brand)}\u0000${normalizeText(row.Series)}`));
const catalogPairs = new Set(products
  .filter((row) => row.brand && row.series)
  .map((row) => `${normalizeText(row.brand)}\u0000${normalizeText(row.series)}`));
const seriesMissing = [...masterPairs].filter((pair) => !catalogPairs.has(pair));
const seriesExtra = [...catalogPairs].filter((pair) => !masterPairs.has(pair));
const unresolvedSourceSeries = seriesRows
  .filter((row) => /\b(to add|tbd|placeholder)\b/i.test(row["Models Covered (summary text)"] || ""))
  .map((row) => ({ brand: row.Brand, series: row.Series, models: row["Models Covered (summary text)"] }));

console.log(JSON.stringify({
  exportedAt: catalog.exportedAt,
  liveCatalog: { total: catalog.total, rows: products.length },
  masterSheet: {
    photoRows: photoRows.length,
    series: seriesRows.length,
    categories: new Set(photoRows.map((row) => row["Part Category"])).size,
    brandCount: new Set(photoRows.map((row) => row.Brand)).size,
    modelRows: sheetRows("Model_List").length,
  },
  comparison: {
    matchedRows: products.length - extraInCatalog.length,
    missingFromCatalog,
    extraInCatalog,
    duplicateMasterKeys,
    fieldMismatchCount: mismatches.length,
    sample20MismatchCount: sampleMismatches.length,
    sample20: sample.map((row) => ({ id: row.id, brand: row.brand, series: row.series, category: row.category, modelsMatch: !sampleMismatchKeys.has(keyOf(row)) })),
    seriesMissing,
    seriesExtra,
  },
  unresolvedSourceSeries,
  sampleCrossCheck: "The workbook's Model_List supplies curated source labels, but no actual equipment nameplate photos/records were supplied in this workspace.",
}, null, 2));
