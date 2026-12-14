import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { PlayerImage } from "./PlayerImage";

export interface PlayerDetail {
  spId: number;
  name: string;
  positionLabel: string;
  grade: number;
  /** 시트 부제목. 예: "최근 12경기 기준", "이 경기 기록" */
  caption: string;
  rows: { label: string; value: string | number }[];
}

interface PlayerDetailDialogProps {
  detail: PlayerDetail | null;
  onClose: () => void;
}

// 경기장 카드는 폭이 52px 라 이름·기록을 다 못 담고, 기존 title 툴팁은 모바일에서 안 보인다.
// 카드를 누르면 모바일은 아래에서 올라오는 시트, 데스크톱은 가운데 대화상자로 상세를 보여준다.
export function PlayerDetailDialog({
  detail,
  onClose,
}: PlayerDetailDialogProps) {
  return (
    <Dialog open={!!detail} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="top-auto bottom-0 max-w-full translate-y-0 rounded-b-none pb-8 sm:top-1/2 sm:bottom-auto sm:max-w-sm sm:-translate-y-1/2 sm:rounded-b-xl sm:pb-4">
        {detail && (
          <>
            <div className="flex items-center gap-3 pr-8">
              <div className="bg-surface-3 flex size-14 shrink-0 items-end justify-center overflow-hidden rounded-full">
                <PlayerImage
                  spid={detail.spId}
                  name={detail.name}
                  className="h-full"
                />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-fg truncate text-base font-bold">
                  {detail.name}
                </DialogTitle>
                <DialogDescription className="text-fg-tertiary text-xs">
                  {detail.positionLabel} · +{detail.grade} · {detail.caption}
                </DialogDescription>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-2">
              {detail.rows.map((row) => (
                <div
                  key={row.label}
                  className="bg-surface-3 rounded-lg px-2 py-2.5 text-center"
                >
                  <dt className="text-fg-tertiary text-xs">{row.label}</dt>
                  <dd className="text-fg mt-0.5 font-bold tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
