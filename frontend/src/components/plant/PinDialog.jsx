import { useEffect, useState } from "react";
import { ShieldCheck, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { http, errMsg } from "@/lib/api";

export const PinDialog = ({ open, onClose, onUnlocked }) => {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) { setPin(""); setErr(""); }
  }, [open]);
  const submit = async (e) => {
    e.preventDefault();
    if (!pin) return;
    setBusy(true);
    try {
      const { data } = await http.post("/auth/pin", { pin });
      onUnlocked(data.token);
    } catch (e2) {
      setErr(errMsg(e2));
      setPin("");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-testid="pin-dialog" className="w-[calc(100%-2rem)] max-w-sm">
        <DialogHeader className="items-center text-center">
          <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--primary)/0.1)] text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <DialogTitle>Enter PIN to edit</DialogTitle>
          <DialogDescription>Viewing is open to everyone. Adding, editing and importing jobs needs the PIN. Stays unlocked on this device for 12 hours.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Input data-testid="pin-input" type="password" inputMode="numeric" autoComplete="off" autoFocus value={pin}
            onChange={(e) => { setPin(e.target.value); setErr(""); }} placeholder="••••"
            className={`h-14 text-center font-mono text-2xl tracking-[0.5em] ${err ? "border-destructive pin-shake" : ""}`} />
          {err && <p data-testid="pin-error" className="text-center text-sm text-destructive">{err}</p>}
          <Button data-testid="pin-submit-button" type="submit" disabled={busy || !pin} className="h-11 w-full font-semibold">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Unlock
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
