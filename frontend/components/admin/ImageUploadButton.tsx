"use client";

import React, { useRef, useState } from "react";
import { Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { uploadAdminImage } from "@/lib/api";

interface ImageUploadButtonProps {
  token: string | null;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}

export default function ImageUploadButton({
  token,
  value,
  onChange,
  folder = "/rida-optical",
  label = "Choose Image",
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!token) {
      setStatusMsg({ text: "Please log in again to upload images.", isError: true });
      return;
    }

    setUploading(true);
    setStatusMsg(null);
    try {
      const result = await uploadAdminImage(token, file, folder);
      if (result.url) {
        onChange(result.url);
        setStatusMsg({ text: "Uploaded to ImageKit!", isError: false });
      }
    } catch (err: any) {
      setStatusMsg({
        text: err?.message || "Image upload failed. Please try again.",
        isError: true,
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        {value && (
          <img
            src={value}
            alt="Preview"
            className="w-16 h-16 rounded-lg object-contain bg-white border border-gray-200 shrink-0"
          />
        )}
        <div className="space-y-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold transition-colors disabled:opacity-60 shadow-xs"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                <span>{label}</span>
              </>
            )}
          </button>
          <p className="text-[10px] text-gray-400">
            Select from gallery / files — auto-uploads to ImageKit
          </p>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center gap-1.5 text-[11px] font-semibold ${
            statusMsg.isError ? "text-red-600" : "text-green-600"
          }`}
        >
          {statusMsg.isError ? (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}
    </div>
  );
}
