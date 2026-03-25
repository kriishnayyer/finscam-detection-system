import { UploadCloud } from "lucide-react";

export function AudioUploader({ onFileSelected, isLoading }) {
  return (
    <label className="glass-panel flex cursor-pointer flex-col items-center justify-center gap-3 border-dashed p-6 text-center transition hover:border-ink/25">
      <UploadCloud className="h-8 w-8 text-ink/70" />
      <div>
        <p className="font-semibold text-ink">Upload audio file</p>
        <p className="mt-1 text-sm text-ink/65">Supports `.wav`, `.mp3`, `.m4a`, `.ogg`, and browser-recorded `.webm`.</p>
      </div>
      <span className="secondary-button">{isLoading ? "Processing..." : "Choose File"}</span>
      <input
        className="hidden"
        type="file"
        accept=".wav,.mp3,.m4a,.ogg,.webm,audio/*"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            onFileSelected(file);
          }
          event.target.value = "";
        }}
      />
    </label>
  );
}

