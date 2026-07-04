import { Button } from "@ai-starter/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@ai-starter/ui/components/sheet";
import { CheckCircle2, Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { useRef, useState } from "react";

interface CsvImportDrawerProps {
  open: boolean;
  onClose: () => void;
}

const TEMPLATE_HEADERS = "name,category,quantity,unit,dietary,expiryDate,isUrgent,isLowStock";
const TEMPLATE_EXAMPLE = "Whole Wheat Bread,Bakery,24,loaves,Vegan,2025-12-31,false,false";
const TEMPLATE_EXAMPLE_2 =
  'Brown Rice (5lb),Grains,12,bags,"GF,Vegan,Halal",2026-06-15,false,false';
const TEMPLATE_EXAMPLE_3 =
  'Canned Chickpeas,Legumes,8,cans,"GF,Vegan,Halal,Kosher",2026-03-10,true,true';

function downloadTemplate() {
  const content = [TEMPLATE_HEADERS, TEMPLATE_EXAMPLE, TEMPLATE_EXAMPLE_2, TEMPLATE_EXAMPLE_3].join(
    "\n",
  );

  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "foodshare_inventory_template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function CsvImportDrawer({ open, onClose }: CsvImportDrawerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (f.name.endsWith(".csv") || f.type === "text/csv") {
      setFile(f);
      setUploaded(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (picked) handleFile(picked);
  };

  const handleUpload = () => {
    // File is ready — backend dev can read `file` here when wiring up the API call.
    // For now, show a confirmation state.
    setUploaded(true);
  };

  const handleClose = () => {
    setFile(null);
    setUploaded(false);
    setIsDragging(false);
    onClose();
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v: boolean) => {
        if (!v) handleClose();
      }}
    >
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader className="border-border border-b pb-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: "#f0f9e0" }}
            >
              <FileSpreadsheet className="h-5 w-5" style={{ color: "#8cc63f" }} />
            </div>
            <div>
              <SheetTitle className="font-sora text-foreground text-lg font-bold">
                Import Inventory from CSV
              </SheetTitle>
              <SheetDescription className="font-manrope text-muted-foreground text-xs">
                Upload a CSV file to populate your inventory automatically
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Step 1 — Download template */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: "#8cc63f" }}
              >
                1
              </span>
              <h3 className="font-sora text-foreground text-sm font-bold">Download the template</h3>
            </div>
            <p className="font-manrope text-muted-foreground mb-3 text-xs leading-relaxed">
              Use our CSV template to make sure your data is in the right format. Fill it in with
              your inventory — one item per row.
            </p>

            {/* Column reference */}
            <div className="border-border bg-muted/40 mb-3 rounded-xl border p-3">
              <p className="font-manrope text-foreground mb-2 text-xs font-semibold">
                Required columns:
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {[
                  { col: "name", note: "Item name" },
                  { col: "category", note: "e.g. Grains, Produce" },
                  { col: "quantity", note: "Number" },
                  { col: "unit", note: "cans, bags, boxes…" },
                  { col: "dietary", note: "GF, Halal, Vegan… (optional)" },
                  { col: "expiryDate", note: "YYYY-MM-DD (optional)" },
                  { col: "isUrgent", note: "true / false (optional)" },
                  { col: "isLowStock", note: "true / false (optional)" },
                ].map(({ col, note }) => (
                  <div key={col} className="flex items-start gap-1">
                    <code className="text-foreground font-mono text-xs font-semibold">{col}</code>
                    <span className="font-manrope text-muted-foreground text-xs">— {note}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={downloadTemplate}
              className="font-manrope hover:bg-muted flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-semibold transition-colors"
              style={{ borderColor: "#d4e8b0", color: "#3d6b1a" }}
            >
              <Download className="h-4 w-4" />
              Download CSV Template
            </button>
          </div>

          {/* Divider */}
          <div className="border-border border-t" />

          {/* Step 2 — Upload */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: "#8cc63f" }}
              >
                2
              </span>
              <h3 className="font-sora text-foreground text-sm font-bold">Upload your CSV file</h3>
            </div>

            {!uploaded ? (
              <>
                {/* Drop zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}
                  className="cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors"
                  style={{
                    borderColor: isDragging ? "#8cc63f" : file ? "#8cc63f" : "#d4e8b0",
                    backgroundColor: isDragging ? "#f0f9e0" : file ? "#f7fbf0" : "transparent",
                  }}
                >
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={handleInputChange}
                  />

                  {file ? (
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{ backgroundColor: "#d4e8b0" }}
                      >
                        <FileSpreadsheet className="h-6 w-6" style={{ color: "#3d6b1a" }} />
                      </div>
                      <p className="font-manrope text-foreground text-sm font-semibold">
                        {file.name}
                      </p>
                      <p className="font-manrope text-muted-foreground text-xs">
                        {(file.size / 1024).toFixed(1)} KB · Click to change file
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="font-manrope text-muted-foreground hover:text-foreground mt-1 flex items-center gap-1 text-xs underline"
                      >
                        <X className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{ backgroundColor: "#f0f9e0" }}
                      >
                        <Upload className="h-6 w-6" style={{ color: "#8cc63f" }} />
                      </div>
                      <p className="font-manrope text-foreground text-sm font-semibold">
                        Drop your CSV file here
                      </p>
                      <p className="font-manrope text-muted-foreground text-xs">
                        or <span className="underline">click to browse</span>
                      </p>
                      <p className="font-manrope text-muted-foreground mt-1 text-xs">
                        Accepts .csv files exported from Excel or Google Sheets
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Success state */
              <div
                className="rounded-2xl border-2 p-6 text-center"
                style={{ borderColor: "#d4e8b0", backgroundColor: "#f0f9e0" }}
              >
                <CheckCircle2 className="mx-auto mb-3 h-12 w-12" style={{ color: "#8cc63f" }} />
                <p className="font-sora text-foreground font-bold">File received!</p>
                <p className="font-manrope text-muted-foreground mt-1 text-sm">
                  <span className="font-semibold">{file?.name}</span> has been uploaded. Your
                  inventory will populate automatically once processed.
                </p>
                <button
                  onClick={() => {
                    setFile(null);
                    setUploaded(false);
                  }}
                  className="font-manrope text-muted-foreground hover:text-foreground mt-4 text-xs underline"
                >
                  Upload another file
                </button>
              </div>
            )}
          </div>

          {/* Note */}
          {!uploaded && (
            <p className="font-manrope text-muted-foreground text-xs leading-relaxed">
              <span className="font-semibold">Note:</span> Multiple dietary tags should be quoted
              and comma-separated in your CSV, e.g.{" "}
              <code className="font-mono">"GF,Vegan,Halal"</code>
            </p>
          )}
        </div>

        <SheetFooter className="border-border border-t pt-4">
          {!uploaded && (
            <Button
              onClick={handleUpload}
              disabled={!file}
              className="font-manrope w-full font-semibold text-white"
              style={{ backgroundColor: file ? "#8cc63f" : undefined }}
            >
              <Upload className="mr-2 h-4 w-4" />
              {file ? `Upload "${file.name}"` : "Select a file to upload"}
            </Button>
          )}
          {uploaded && (
            <Button
              onClick={handleClose}
              className="font-manrope w-full font-semibold text-white"
              style={{ backgroundColor: "#8cc63f" }}
            >
              Done
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
