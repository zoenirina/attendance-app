'use client';

import Sidebar2 from "../component/SidebarAdmin";
import SoftBackground from "@/components/SoftBackground";

export default function ProfLayout({ children }) {
  return (
    <div className="flex w-full min-h-screen">
      <Sidebar2 />
      <div className="flex-1 lg:ml-60">
        <SoftBackground>
          <main className="w-full min-h-screen">
            {children}
          </main>
        </SoftBackground>
      </div>
    </div>
  );
}