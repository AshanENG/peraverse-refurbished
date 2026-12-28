import {api} from '../../demo'
import React, { useState, useEffect, useCallback } from "react";
import SvgHeatmap from "./SvgHeatmap.jsx";
import EnhancedSearchBar from "./HeatMapAnalysis/EnhancedSearchBar";
import { LoadingView, ErrorView } from "./utils/uiHelpers";
import { fetchBuildingHistoryByName, fetchCrowd, getPollOptions } from "./utils/api";

// Types
interface CrowdData {
  buildingId: string;
  buildingName: string;
  currentCount: number;
  timestamp: string;
  capacity: number;
}

interface BuildingHistoryData {
  timestamp: string;
  current_count: number;
}

const CrowdManagement: React.FC = () => {
  // State
  const [crowdData, setCrowdData] = useState<CrowdData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<string>("all");
  const [buildingHistory, setBuildingHistory] = useState<BuildingHistoryData[]>([]);
  const pollOptions = getPollOptions();
  const [pollSeconds, setPollSeconds] = useState<number>(() => 
    pollOptions.includes(10) ? 10 : pollOptions[0]
  );

  const fetchData = useCallback(async () => {
    try {
      const rows = await fetchCrowd();
      setCrowdData(rows);
      setError(null);
    } catch {
      setError("Synthetic occupancy unavailable.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    if (!pollSeconds) return;
    const timer = setInterval(fetchData, pollSeconds * 1000);
    return () => clearInterval(timer);
  }, [fetchData, pollSeconds]);

  const [prediction,setPrediction]=useState<number|null>(null)
  const selected = crowdData.find(row => row.buildingId === selectedBuilding);
  useEffect(() => {
    let active = true;
    setBuildingHistory([]);
    setPrediction(null)
    if (selected) {
      api('estimates').then(rows=>{if(active)setPrediction(rows.find((r:{building_id:string})=>r.building_id===selected.buildingId)?.estimate??null)}).catch(()=>{})
      fetchBuildingHistoryByName(selected.buildingName)
        .then(rows => { if (active) setBuildingHistory(rows); })
        .catch(() => { if (active) setBuildingHistory([]); });
    }
    return () => { active = false; };
  }, [selected]);

  const resetFilters = () => setSelectedBuilding("all");
  const handleSearch = (query: string) => { if (!query.trim()) resetFilters(); };
  const handleBuildingSelect = setSelectedBuilding;

  // Loading and error states
  if (loading) {
    return (
      <div className="pt-5 pb-8 min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <LoadingView message="Loading crowd data..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-5 pb-8 min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <ErrorView error={error} onRetry={fetchData} />
        </div>
      </div>
    );
  }

  return (
    <div className="pt-5 pb-8 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">

        <div className="text-sm text-gray-700 mb-4 bg-white px-4 py-3 rounded-lg border-l-4 border-emerald-500">
          <strong>Simulated snapshot · </strong>{crowdData[0]?.timestamp}
          {selected && <p>{selected.buildingName} · {selected.currentCount} of {selected.capacity} places occupied</p>}
          {selected && prediction!==null && <p className="text-indigo-800">Experimental 12:15 estimate · {prediction} visitors · EMA on simulated history, accuracy unknown</p>}
          {selected && <p>{buildingHistory.map(row => row.timestamp + " (" + row.current_count + ")").join(" · ") || "History unavailable"}</p>}
        </div>
        {/* Controls */}
        <div className="bg-white p-3 sm:p-5 rounded-xl shadow-sm mb-5 relative z-20">
          <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1.3fr] items-center gap-3">
            {/* Building Selection */}
            <div className="flex flex-col gap-2 min-w-0">
              <label className="text-sm font-medium text-gray-700">Building:</label>
              <div className="flex gap-2">
                <button
                  onClick={resetFilters}
                  className={`px-4 py-3 border rounded-lg font-medium text-sm transition-all duration-150 focus:outline-none ${
                    selectedBuilding === "all"
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  All
                </button>
                <select
                  aria-label="Building" value={selectedBuilding}
                  onChange={(e) => handleBuildingSelect(e.target.value)}
                  className="px-3 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 text-sm transition-all duration-150 min-w-0 w-full focus:outline-none focus:border-blue-500 focus:shadow-sm focus:shadow-blue-100"
                >
                  <option value="all">All Buildings</option>
                  {crowdData.map((d) => (
                    <option key={d.buildingId} value={d.buildingId}>
                      {d.buildingName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2 min-w-0">
              <label className="text-sm font-medium text-gray-700">Auto-refresh (sec):</label>
              <select
                aria-label="Auto-refresh seconds" value={pollSeconds}
                onChange={(e) => setPollSeconds(Number(e.target.value))}
                className="px-3 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 text-sm transition-all duration-150 min-w-0 w-full focus:outline-none focus:border-blue-500 focus:shadow-sm focus:shadow-blue-100"
              >
                {pollOptions.map(s => (
                  <option key={s} value={s}>{s === 0 ? "Paused" : s}</option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="flex flex-col gap-2 min-w-0">
              <label className="text-sm font-medium text-gray-700">Search Buildings:</label>
              <EnhancedSearchBar 
                onSearch={handleSearch}
                onBuildingSelect={handleBuildingSelect}
                buildings={crowdData.map(d => ({
                  buildingId: d.buildingId,
                  buildingName: d.buildingName
                }))}
                placeholder="Search buildings..."
              />
            </div>
          </div>
        </div>

        

        {/* Heat Map */}
        <div className="mb-8">
          <SvgHeatmap pollSeconds={pollSeconds} />
        </div>
      </div>
    </div>
  );
};

export default CrowdManagement;