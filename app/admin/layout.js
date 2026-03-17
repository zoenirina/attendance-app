'use client';

import Sidebar from "../component/SidebarAdmin";
import SoftBackground from "@/components/SoftBackground"
import { Toaster } from "sonner";

export default function AdminLayout({ children }) {
  return (
    <div className="flex w-full min-h-screen">
      {/* Sidebar fixe */}
      <Sidebar />

      {/* Contenu principal */}
      <div className="flex-1 lg:ml-60">
        <SoftBackground>
          <main className="w-full min-h-screen">
            {children}
          </main>
        </SoftBackground>
      </div>
      <Toaster richColors />
    </div>
  );
}
