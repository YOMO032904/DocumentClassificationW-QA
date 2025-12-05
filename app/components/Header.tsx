import Link from "next/link";
import { FileText } from "lucide-react";

export default function Header() {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-gray-200/50 shadow-sm">
      <div className="container flex items-center justify-between py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gradient-to-br from-indigo-500 to-teal-400 p-2.5 text-white shadow-lg">
            <FileText size={24} strokeWidth={2.5} />
          </div>
          <Link href="/" className="text-xl font-bold gradient-text">
            Document QA
          </Link>
        </div>

        <nav className="hidden sm:flex items-center gap-6">
          <Link href="#" className="text-sm text-gray-600 hover:text-indigo-600 transition">
            Features
          </Link>
          <Link href="#" className="text-sm text-gray-600 hover:text-indigo-600 transition">
            Docs
          </Link>
          <Link href="#" className="text-sm btn-primary shadow-md">
            Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}
