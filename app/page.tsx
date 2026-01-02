"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import dynamic from "next/dynamic";
import type { Position } from "../components/ui/globe";

const World = dynamic(() => import("../components/ui/globe").then((m) => m.World), {
  ssr: false,
});

export default function GlobeDemo() {
  const [inputValue, setInputValue] = useState("");
  const [markers, setMarkers] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [ipData, setIpData] = useState<any>(null); // Store IP details

  const handleSubmit = async () => {
    if (!inputValue.trim()) {
      alert("Please enter a domain or IP address");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/sendData", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputValue }),
      });

      const data = await res.json();

      if (data.success) {
        setMarkers([
          {
            order: 1,
            startLat: data.lat,
            startLng: data.lon,
            color: "yellow",
          },
        ]);
        setIpData(data); // Save the IP details
      } else {
        alert(data.message || "Invalid IP/domain");
        setIpData(null);
      }
    } catch (error) {
      console.error("Error fetching location:", error);
      alert("Something went wrong. Try again.");
      setIpData(null);
    }

    setLoading(false);
  };

  const globeConfig = {
    globeColor: "#062056",
    atmosphereColor: "#FFFFFF",
    atmosphereAltitude: 0.1,
    emissive: "#062056",
    emissiveIntensity: 0.1,
    shininess: 0.9,
    ambientLight: "#38bdf8",
    directionalLeftLight: "#ffffff",
    directionalTopLight: "#ffffff",
    pointLight: "#ffffff",
    autoRotate: true,
    autoRotateSpeed: 0.5,
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 h-screen bg-black w-full">
      <h2 className="text-center text-2xl md:text-4xl font-bold text-white mb-6">
        Enter Your IP Address / Domain
      </h2>

      <div className="flex items-center gap-2 mb-6">
        <input
          type="text"
          className="border border-indigo-700 bg-black text-white rounded-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Enter domain or IP"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button
          className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg transition"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Loading..." : "Submit"}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      />

      {/* Globe + Sidebar */}
      <div className="flex w-full h-[32rem] md:h-[40rem] gap-4">
        <div className="flex-1 relative">
          <World data={markers} globeConfig={globeConfig} />
        </div>

        {/* IP Details Sidebar */}
        <div className="w-80 bg-gray-900 text-white p-4 rounded-md overflow-auto">
          {ipData ? (
            <div>
              <h3 className="text-xl font-bold mb-2">IP Details</h3>
              <p><strong>IP:</strong> {ipData.ip}</p>
              <p><strong>City:</strong> {ipData.city}</p>
              <p><strong>Region:</strong> {ipData.region}</p>
              <p><strong>Country:</strong> {ipData.country_name}</p>
              <p><strong>Latitude:</strong> {ipData.lat}</p>
              <p><strong>Longitude:</strong> {ipData.lon}</p>
              <p><strong>Timezone:</strong> {ipData.timezone}</p>
              <p><strong>ISP:</strong> {ipData.org}</p>
            </div>
          ) : (
            <p className="text-gray-400">IP details will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
