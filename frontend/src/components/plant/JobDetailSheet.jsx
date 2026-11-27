import { Pencil, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { fmtDate, fmtINR } from "@/lib/plant";
import { photoUrl } from "@/lib/api";
import { WorkTypeBadge, CategoryBadge, JobNo } from "./Badges";

const Row = ({ label, children }) => (
  <div className="border-b py-3 last:border-0">
    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
    <div className="mt-1 text-sm">{children || <span className="text-muted-foreground">—</span>}</div>
  </div>
);

export const JobDetailSheet = ({ job, onClose, onEdit, onDelete }) => (
  <Sheet open={!!job} onOpenChange={(o) => !o && onClose()}>
    <SheetContent data-testid="job-detail-sheet" className="w-full overflow-y-auto sm:max-w-lg">
      {job && (
        <>
          <SheetHeader className="text-left">
            <div className="flex items-center gap-2"><JobNo no={job.job_no} /><WorkTypeBadge type={job.work_type} /></div>
            <SheetTitle className="text-lg leading-snug">{job.description}</SheetTitle>
          </SheetHeader>
          {job.photo_path && (
            <a href={photoUrl(job.photo_path)} target="_blank" rel="noreferrer" className="mt-4 block">
              <img data-testid="job-detail-photo" src={photoUrl(job.photo_path)} alt="Work done" className="max-h-72 w-full rounded-md border object-cover" />
            </a>
          )}
          <div className="mt-2">
            <Row label="Date">{fmtDate(job.date)}</Row>
            <Row label="Plant area / unit">{job.area}{job.unit ? ` · ${job.unit}` : ""}</Row>
            <Row label="Type of work"><CategoryBadge name={job.category} /></Row>
            <Row label="Technical remarks">{job.remarks}</Row>
            <Row label="Spares used">{job.spares}</Row>
            <Row label="Spares cost">{job.cost ? fmtINR(job.cost) : ""}</Row>
          </div>
          <div className="mt-6 flex gap-2">
            <Button data-testid="job-edit-button" className="flex-1" onClick={() => onEdit(job)}><Pencil className="h-4 w-4" /> Edit job</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button data-testid="job-delete-button" variant="outline" className="text-destructive"><Trash2 className="h-4 w-4" /> Delete</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete job #{job.job_no}?</AlertDialogTitle>
                  <AlertDialogDescription>This removes the job from the history and dashboard.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="job-delete-cancel">Cancel</AlertDialogCancel>
                  <AlertDialogAction data-testid="job-delete-confirm" onClick={() => onDelete(job)}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </>
      )}
    </SheetContent>
  </Sheet>
);
