import { Link } from "react-router";

export default function Header() {
  return (
    <header className="bg-canvas/80 border-line sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-15 max-w-6xl items-center px-4 sm:px-6">
        <Link
          to="/"
          className="text-fg text-xl font-black tracking-tight sm:text-2xl"
        >
          <span className="text-brand">FC</span>TACTICS
        </Link>
      </div>
    </header>
  );
}
