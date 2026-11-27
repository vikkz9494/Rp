import { Lock, Unlock, FileSpreadsheet, Download, Plus, MoreVertical, Factory } from "lucide-react";
import { Button } from "@/components/ui/button";

const DARK_BTN = "border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PinButton = ({ unlocked, onUnlock, onLock }) => (
  <Button
    data-testid="pin-toggle-button"
    variant="outline"
    size="sm"
    onClick={unlocked ? onLock : onUnlock}
    className={unlocked ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30 hover:text-white" : DARK_BTN}
  >
    {unlocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
    <span className="hidden sm:inline">{unlocked ? "Editing on" : "Unlock editing"}</span>
  </Button>
);

export const AppHeader = ({ total, latest, unlocked, onUnlock, onLock, onImport, onExport, onNew }) => (
  <header className="sticky top-0 z-30 border-b bg-[hsl(var(--steel))] text-white">
    <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 lg:px-8">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary">
        <Factory className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <h1 data-testid="app-title" className="truncate text-base font-semibold leading-tight sm:text-lg">
          Rolling Plant Equipment History
        </h1>
        <p className="truncate text-xs text-white/60">
          Mechanical maintenance log · {total} jobs{latest ? ` · latest ${latest}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2 text-foreground">
        <PinButton unlocked={unlocked} onUnlock={onUnlock} onLock={onLock} />
        <Button data-testid="import-excel-button" variant="outline" size="sm" className={`hidden md:inline-flex ${DARK_BTN}`} onClick={onImport}>
          <FileSpreadsheet className="h-4 w-4" /> Import Excel
        </Button>
        <Button data-testid="export-csv-button" variant="outline" size="sm" className={`hidden md:inline-flex ${DARK_BTN}`} onClick={onExport}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
        <Button data-testid="log-job-button" size="sm" className="hidden md:inline-flex font-semibold" onClick={onNew}>
          <Plus className="h-4 w-4" /> Log Job
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button data-testid="mobile-menu-button" variant="outline" size="sm" className={`md:hidden px-2 ${DARK_BTN}`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem data-testid="mobile-import-excel" onClick={onImport}>
              <FileSpreadsheet className="mr-2 h-4 w-4" /> Import Excel
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="mobile-export-csv" onClick={onExport}>
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  </header>
);
