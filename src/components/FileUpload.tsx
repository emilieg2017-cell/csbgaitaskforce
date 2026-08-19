"use client";

import { useCallback, useRef, useState } from "react";
import type { ExtractedDocument } from "@/lib/types";

export function FileUpload({
  label,
  helpText,
  documents,
  onChange,
}: {
  label: string;
  helpText?: string;
  documents: ExtractedDocument[];
  onChange: (docs: ExtractedDocument[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) return;
      setUploading(true);
      setError(null);
      try {
        const formData = new FormData();
        for (const file of list) formData.append("files", file);
        const res = await fetch("/api/extract", { method: "POST", body: formData });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Upload failed.");
        }
        onChange([...documents, ...(data.documents as ExtractedDocument[])]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed.");
      } finally {
        setUploading(false);
      }
    },
    [documents, onChange],
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        className={`cursor-pointer rounded-lg border-2 border-dashed px-5 py-6 text-center transition-colors ${
          dragActive ? "border-gold bg-amber-bg" : "border-line bg-white hover:border-navy/40"
        }`}
      >
        <p className="text-sm font-semibold text-navy-deep">{label}</p>
        {helpText && <p className="mt-1 text-xs text-ink-soft">{helpText}</p>}
        <p className="mt-2 text-xs text-ink-soft">
          {uploading ? "Uploading…" : "Drag files here, or click to browse. Any file type is accepted."}
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) uploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && <p className="mt-2 text-xs text-error-text">{error}</p>}

      {documents.length > 0 && (
        <ul className="mt-3 space-y-2">
          {documents.map((doc) => (
            <li
              key={doc.id}
              className="flex items-start justify-between gap-3 rounded-md border border-line bg-white px-3 py-2 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{doc.name}</p>
                {doc.kind === "text" && doc.truncated && (
                  <p className="text-xs text-amber-text">
                    Only the first portion of this file was used (large file).
                  </p>
                )}
                {doc.kind === "unsupported" && (
                  <p className="text-xs text-amber-text">{doc.message}</p>
                )}
                {doc.kind === "error" && <p className="text-xs text-error-text">{doc.message}</p>}
                {doc.kind === "text" && !doc.truncated && (
                  <p className="text-xs text-ok-text">Ready to use as context.</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onChange(documents.filter((d) => d.id !== doc.id))}
                className="shrink-0 text-xs font-medium text-ink-soft hover:text-error-text"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
