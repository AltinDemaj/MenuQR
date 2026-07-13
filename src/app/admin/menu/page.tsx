import { MenuEditor } from "@/components/menu/menu-editor";

export default function AdminMenuPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-900">Menu</h1>
      <p className="mt-1 text-stone-500">
        Build your digital menu with categories and items.
      </p>
      <div className="mt-8">
        <MenuEditor />
      </div>
    </div>
  );
}
