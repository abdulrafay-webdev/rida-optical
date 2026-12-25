"use client";

import React, { useRef, useState } from "react";
import { OpticalSelection } from "@/types";
import { Upload, Eye, AlertTriangle, X, MessageCircle } from "lucide-react";

interface OpticalPrescriptionBuilderProps {
  selection: OpticalSelection;
  onChange: (selection: OpticalSelection) => void;
}

export default function OpticalPrescriptionBuilder({
  selection,
  onChange,
}: OpticalPrescriptionBuilderProps) {
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleTypeChange = (type: "frame_only" | "prescription") => {
    if (type === "frame_only") {
      onChange({
        type: "frame_only",
        totalOpticalSurcharge: 0,
      });
    } else {
      onChange({
        type: "prescription",
        prescriptionDetails: selection.prescriptionDetails || {},
        totalOpticalSurcharge: 0,
      });
    }
  };

  const handlePrescriptionTextChange = (text: string) => {
    onChange({
      ...selection,
      type: "prescription",
      prescriptionDetails: {
        ...selection.prescriptionDetails,
        prescriptionText: text,
      },
      totalOpticalSurcharge: 0,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    const reader = new FileReader();
    reader.onloadend = () => {
      onChange({
        ...selection,
        type: "prescription",
        prescriptionDetails: {
          ...selection.prescriptionDetails,
          prescriptionFileName: file.name,
          prescriptionFileUrl:
            typeof reader.result === "string" ? reader.result : undefined,
        },
        totalOpticalSurcharge: 0,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setFileName("");
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    onChange({
      ...selection,
      prescriptionDetails: {
        ...selection.prescriptionDetails,
        prescriptionFileName: undefined,
        prescriptionFileUrl: undefined,
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Frame Only vs Prescription Lenses Toggle */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
          Select Lens Option
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleTypeChange("frame_only")}
            className={`p-3.5 rounded-xl border-2 text-left transition-all ${
              selection.type === "frame_only"
                ? "border-brand-primary bg-brand-primary/5 shadow-xs"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <span className="block text-sm font-bold text-gray-900">
              Frame Only
            </span>
            <span className="block text-xs text-gray-500 mt-0.5">
              Without prescription lenses
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange("prescription")}
            className={`p-3.5 rounded-xl border-2 text-left transition-all flex items-start gap-2.5 ${
              selection.type === "prescription"
                ? "border-brand-primary bg-brand-primary/5 shadow-xs"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }`}
          >
            <Eye className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
            <div>
              <span className="block text-sm font-bold text-gray-900">
                Prescription Lenses
              </span>
              <span className="block text-xs text-gray-500 mt-0.5">
                Add your eye number (optional)
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Prescription Section */}
      {selection.type === "prescription" && (
        <div className="space-y-4 pt-1">
          {/* Important Note */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed space-y-1.5">
              <p>
                <strong>Important Note:</strong> If your prescription has a high cylinder (above ±2.00) or requires bifocal/progressive lenses, please contact us via WhatsApp for a customized quote.
              </p>
              <p className="font-semibold">
                For single vision glasses, simply follow the steps below
              </p>
              <a
                href="https://wa.me/923212318001?text=Assalam-o-Alaikum%2C%20I%20need%20a%20quote%20for%20prescription%20lenses."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-green-700 hover:text-green-800 font-bold underline underline-offset-2 pt-0.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp: +92 321 2318001</span>
              </a>
            </div>
          </div>

          {/* Step 1: Optional Prescription Image Upload */}
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-800">
                Upload Prescription Image{" "}
                <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            {previewUrl ? (
              <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-gray-200">
                <img
                  src={previewUrl}
                  alt="Prescription preview"
                  className="w-16 h-16 rounded-lg object-contain bg-gray-50 border border-gray-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-800 truncate">
                    {fileName}
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-semibold text-brand-primary hover:underline mt-0.5"
                  >
                    Change image
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  aria-label="Remove prescription image"
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-brand-primary/40 hover:border-brand-primary bg-white text-brand-primary text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>Choose Prescription Image</span>
              </button>
            )}
          </div>

          {/* Step 2: Optional Prescription Text */}
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-2">
            <label className="block text-xs font-bold text-gray-800">
              Write Prescription in Text{" "}
              <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={selection.prescriptionDetails?.prescriptionText || ""}
              onChange={(e) => handlePrescriptionTextChange(e.target.value)}
              placeholder="Example: Right (OD): -1.50, Left (OS): -1.75, PD: 62mm..."
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs text-gray-800 focus:outline-none focus:border-brand-primary"
            />
          </div>
        </div>
      )}
    </div>
  );
}
