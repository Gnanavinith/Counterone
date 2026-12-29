import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import { useAuthStore } from '@/shared/stores/authStore.js';

const TEMPLATE_ROWS = [
  {
    'Product Name': 'Cotton Printed Nighty',
    'Product Type': 'size_color',
    Category: 'Nightwear',
    Brand: 'Ukkadam Classics',
    HSN: '6208',
    Unit: 'pcs',
    'GST %': 5,
    SKU: 'NGT-COT-L',
    Barcode: '8901001001',
    Size: 'L',
    Colour: '',
    'Attr 1 Name': '',
    'Attr 1 Value': '',
    'Attr 2 Name': '',
    'Attr 2 Value': '',
    MRP: 650,
    'Retail Price': 550,
    'Wholesale Price': 460,
    'Min WS Qty': 5,
    Cost: 340,
    'Opening Stock': 15,
  },
  {
    'Product Name': 'Kanjivaram Silk Saree',
    'Product Type': 'size_color',
    Category: 'Sarees',
    Brand: 'Kanchi Looms',
    HSN: '5007',
    Unit: 'pcs',
    'GST %': 5,
    SKU: 'SAR-MRN',
    Barcode: '8901001002',
    Size: '',
    Colour: 'Maroon',
    'Attr 1 Name': '',
    'Attr 1 Value': '',
    'Attr 2 Name': '',
    'Attr 2 Value': '',
    MRP: 3200,
    'Retail Price': 2850,
    'Wholesale Price': 2400,
    'Min WS Qty': 3,
    Cost: 1950,
    'Opening Stock': 8,
  },
  {
    'Product Name': 'Ponni Boiled Rice',
    'Product Type': 'custom',
    Category: 'Grocery',
    Brand: 'Farm Fresh',
    HSN: '1006',
    Unit: 'kg',
    'GST %': 5,
    SKU: 'RICE-5KG',
    Barcode: '8901001003',
    Size: '',
    Colour: '',
    'Attr 1 Name': 'Weight',
    'Attr 1 Value': '5 kg',
    'Attr 2 Name': '',
    'Attr 2 Value': '',
    MRP: 360,
    'Retail Price': 330,
    'Wholesale Price': 300,
    'Min WS Qty': 10,
    Cost: 265,
    'Opening Stock': 40,
  },
  {
    'Product Name': 'USB-C Fast Charger 20W',
    'Product Type': 'single',
    Category: 'Electronics',
    Brand: 'VoltOne',
    HSN: '8504',
    Unit: 'pcs',
    'GST %': 18,
    SKU: 'CHG-20W-01',
    Barcode: '8901001004',
    Size: '',
    Colour: '',
    'Attr 1 Name': '',
    'Attr 1 Value': '',
    'Attr 2 Name': '',
    'Attr 2 Value': '',
    MRP: 799,
    'Retail Price': 649,
    'Wholesale Price': 520,
    'Min WS Qty': 5,
    Cost: 390,
    'Opening Stock': 25,
  },
];

function mapSheetRow(raw, idx) {
  return {
    rowNumber: idx + 2,
    productName: raw['Product Name'] ?? raw.productName ?? '',
    productType: raw['Product Type'] ?? raw.productType ?? 'size_color',
    categoryName: raw.Category ?? raw.categoryName ?? '',
    brandName: raw.Brand ?? raw.brandName ?? '',
    hsnCode: raw.HSN ?? raw.hsnCode ?? '',
    unit: raw.Unit ?? raw.unit ?? 'pcs',
    gstRatePercent: raw['GST %'] ?? raw.gstRatePercent ?? 5,
    sku: raw.SKU ?? raw.sku ?? '',
    barcode: raw.Barcode ?? raw.barcode ?? '',
    size: raw.Size ?? raw.size ?? '',
    color: raw.Colour ?? raw.Color ?? raw.color ?? '',
    attr1Name: raw['Attr 1 Name'] ?? raw.attr1Name ?? '',
    attr1Value: raw['Attr 1 Value'] ?? raw.attr1Value ?? '',
    attr2Name: raw['Attr 2 Name'] ?? raw.attr2Name ?? '',
    attr2Value: raw['Attr 2 Value'] ?? raw.attr2Value ?? '',
    mrpRupees: raw.MRP ?? raw.mrpRupees ?? '',
    sellingRupees: raw['Retail Price'] ?? raw.sellingRupees ?? '',
    wholesaleRupees: raw['Wholesale Price'] ?? raw.wholesaleRupees ?? '',
    minWholesaleQty: raw['Min WS Qty'] ?? raw.minWholesaleQty ?? 1,
    costRupees: raw.Cost ?? raw.costRupees ?? 0,
    initialStock: raw['Opening Stock'] ?? raw.initialStock ?? 0,
  };
}

export default function ProductImportPage() {
  const branches = useAuthStore((s) => s.branches);
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const activeBranchId = selectedBranchId || branches[0]?.id || '';

  const [rawRows, setRawRows] = useState([]);
  const [preview, setPreview] = useState(null);
  const [resultNotice, setResultNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const previewMutation = useMutation({
    mutationFn: (rows) => apiClient.post('/products/import/preview', { rows }),
    onSuccess: (res) => {
      setPreview(res.data);
      setErrorMsg('');
    },
    onError: (err) => setErrorMsg(err?.message || 'Could not validate import file'),
  });

  const importMutation = useMutation({
    mutationFn: (rows) =>
      apiClient.post('/products/import', { branchId: activeBranchId || undefined, rows }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      const d = res.data;
      setResultNotice(
        `Imported ${d.createdProductsCount} products (${d.createdVariantsCount} variants). Skipped ${d.skippedInvalidRows} invalid rows.`
      );
      setPreview(null);
      setRawRows([]);
    },
    onError: (err) => setErrorMsg(err?.message || 'Import failed'),
  });

  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet(TEMPLATE_ROWS);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'counterone-products-template.xlsx');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setResultNotice('');
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const jsonRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });
      if (!jsonRows.length) {
        setErrorMsg('The uploaded spreadsheet is empty.');
        return;
      }
      const mapped = jsonRows.map(mapSheetRow);
      setRawRows(mapped);
      previewMutation.mutate(mapped);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not read Excel/CSV file');
    }
  };

  return (
    <DashboardLayout
      title="Import Products"
      actions={
        <button type="button" onClick={handleDownloadTemplate} className="btn btn-primary">
          <Download size={18} strokeWidth={1.75} />
          <span>Download Template</span>
        </button>
      }
    >
      <div className="mb-4">
        <Link to="/products" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back to Products</span>
        </Link>
      </div>

      <div className="space-y-6">
        {resultNotice && (
          <div className="flex items-center gap-2 rounded-lg border border-[var(--success)]/40 px-4 py-3 text-sm text-[var(--success)]">
            <CheckCircle2 size={18} strokeWidth={1.75} />
            <span>{resultNotice}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-[var(--danger)]/40 px-4 py-3 text-sm text-[var(--danger)]"
          >
            <AlertCircle size={18} strokeWidth={1.75} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="card space-y-4">
          <div className="flex items-center gap-3">
            <FileSpreadsheet size={20} strokeWidth={1.75} className="text-[var(--primary)]" />
            <div>
              <h2 className="h3">Upload Excel (.xlsx / .csv)</h2>
              <p className="caption">
                Download the template first, fill rows for Single Item, Size &amp; Colour, or Custom
                Attributes, then upload to preview errors before importing.
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] p-8 text-center hover:border-[var(--primary)]">
            <Upload size={22} strokeWidth={1.75} className="mb-2 text-[var(--primary)]" />
            <span className="font-medium">Choose .xlsx, .xls, or .csv file</span>
            <span className="caption mt-1">Rows are validated before creating any product</span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {preview && (
          <div className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="h3">Import Preview</h2>
                <p className="caption">
                  {preview.validCount} valid rows · {preview.errorCount} rows with errors
                </p>
              </div>
              <button
                type="button"
                disabled={preview.validCount === 0 || importMutation.isPending}
                onClick={() => importMutation.mutate(rawRows)}
                className="btn btn-primary"
              >
                <Upload size={18} strokeWidth={1.75} />
                <span>
                  {importMutation.isPending
                    ? 'Importing...'
                    : `Import ${preview.validCount} Valid Rows`}
                </span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Row</th>
                    <th>Product</th>
                    <th>Type</th>
                    <th>SKU</th>
                    <th>Attributes</th>
                    <th className="amount">Retail (₹)</th>
                    <th className="amount">Stock</th>
                    <th>Status / Errors</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((r) => {
                    const n = r.normalized;
                    const attrSummary =
                      n.productType === 'single'
                        ? 'Single Item'
                        : n.productType === 'custom'
                        ? Object.entries(n.variant.attributes || {})
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(', ')
                        : [n.variant.size, n.variant.color].filter(Boolean).join(' · ');

                    return (
                      <tr key={r.rowNumber}>
                        <td className="caption">#{r.rowNumber}</td>
                        <td className="font-medium">{n.productName || '—'}</td>
                        <td className="caption">{n.productType}</td>
                        <td className="font-mono text-xs">{n.variant.sku || '—'}</td>
                        <td className="caption">{attrSummary || '—'}</td>
                        <td className="amount">{((n.variant.sellingPricePaise || 0) / 100).toFixed(2)}</td>
                        <td className="amount">{n.variant.initialStock}</td>
                        <td>
                          {r.valid ? (
                            <span className="badge text-[var(--success)]">Valid</span>
                          ) : (
                            <div className="text-xs text-[var(--danger)]">
                              {r.errors.join('; ')}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
