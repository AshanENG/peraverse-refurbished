import Navigation from './Navigation';
import Operations from './Operations'
import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";

// Import pages
import OverviewPage from "./OverviewPage";
import ExportPage from "./ExportPage";

// Import Organizer management components


interface OrganizerDashBoardProps {
  onLogout: () => void;
}

function OrganizerDashBoard({ onLogout }: OrganizerDashBoardProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Get the current date in a nice format
  const currentDate = new Date().toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="flex h-[calc(100dvh-28px)] bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Header */}
        <Header
          eventInfo={{
            title: "EngEx 2025 - PeraVerse Exhibition Management System by PeraCom",
            date: currentDate, // Dynamically updated date
            location: "Faculty of Engineering University of Peradeniya",
          }}
          userInfo={{
            name: "Organizer",
            role: sessionStorage.getItem("role") || "Organizer",
          }}
          onLogout={onLogout}
        />

        {/* Routes */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Routes>
            {/* Default → redirect to /overview */}
            <Route index element={<Navigate to="overview" replace />} />

            {/* Route Definitions */}
            <Route path="navigation" element={sessionStorage.getItem("role")==="Admin"?<Navigation/>:<Navigate to="/dashboard/overview" replace/>} />
            <Route path="overview" element={<OverviewPage />} />
            <Route path="heatmaps" element={<Operations key="estimates" view="estimates"/>} />
            <Route path="feedback" element={<Operations key="feedback" view="feedback"/>} />
            <Route path="export" element={<ExportPage />} />
            <Route path="buildings" element={<Operations key="buildings" view="buildings"/>} />
            <Route path="events" element={<Operations key="events" view="events"/>} />
            <Route path="notifications" element={<Operations key="notifications" view="notifications"/>} />
            <Route path="memories" element={<Operations key="memories" view="memories"/>} />

            {/* Organizers routes */}
            <Route path="organizers" element={<Operations key="organizers" view="organizers"/>} /> {/* List all organizers */}
            <Route path="organizers/:id" element={<Operations key="organizers" view="organizers"/>} /> {/* Edit a specific organizer */}

            {/* Fallback: redirect unknown dashboard routes to overview */}
            <Route path="*" element={<Navigate to="overview" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default OrganizerDashBoard;
