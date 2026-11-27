import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { http, photoUrl, errMsg } from "@/lib/api";

const shrink = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("resize"))), "image/jpeg", 0.85);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

export const PhotoField = ({ value, onChange }) => {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const blob = await shrink(file);
      const fd = new FormData();
      fd.append("file", blob, "photo.jpg");
      const { data } = await http.post("/upload", fd);
      onChange(data.path);
    } catch (err) {
      toast.error(err?.response ? errMsg(err) : "Could not read this photo");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex items-center gap-3">
      {value ? (
        <div className="relative">
          <img data-testid="job-form-photo-preview" src={photoUrl(value)} alt="Work" className="h-20 w-20 rounded-md border object-cover" />
          <button data-testid="job-form-photo-remove" type="button" onClick={() => onChange("")} className="absolute -right-2 -top-2 rounded-full bg-foreground p-1 text-background">
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : null}
      <button data-testid="job-form-photo-button" type="button" disabled={busy} onClick={() => ref.current?.click()}
        className="flex h-20 flex-1 items-center justify-center gap-2 rounded-md border border-dashed bg-secondary/40 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
        {busy ? "Uploading..." : value ? "Change photo" : "Take or add photo"}
      </button>
      <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} data-testid="job-form-photo-input" />
    </div>
  );
};
