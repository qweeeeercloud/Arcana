import { ArrowLeft } from "lucide-react";

export function BackButton({ to, onClick }: { to: string; onClick: () => void }) {
  return (
    <button type="button" className="button back-button" onClick={onClick}>
      <ArrowLeft size={19} aria-hidden="true" />
      <span>返回{to}</span>
    </button>
  );
}
