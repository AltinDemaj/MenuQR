import { PosTerminal } from "@/components/pos/pos-terminal";

export default function AdminPosPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-900">POS</h1>
      <p className="mt-1 text-stone-500">
        Tap items to add to order. Menu syncs automatically.
      </p>
      <div className="mt-6">
        <PosTerminal />
      </div>
    </div>
  );
}
