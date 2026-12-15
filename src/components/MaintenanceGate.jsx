
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import MaintenancePage from "../pages/MaintenancePage";
import "../styles/maintenance-page.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

function MaintenanceGate() {
  const [loading, setLoading] = useState(true);
  const [maintenanceSettings, setMaintenanceSettings] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function checkMaintenanceStatus() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/maintenance/public`,
          {
            method: "GET",
            credentials: "omit",
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to check maintenance status.");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error("Invalid maintenance status response.");
        }

        if (isMounted) {
          setMaintenanceSettings(
            result.data?.isEnabled === true ? result.data : null
          );
        }
      } catch (error) {
        console.error("Maintenance status check failed:", error);

        // Fail open: do not block the public website.
        if (isMounted) {
          setMaintenanceSettings(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    checkMaintenanceStatus();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="maintenance-check-loading">
        <span className="maintenance-check-spinner" />
        <p>Checking website status...</p>
      </div>
    );
  }

  if (maintenanceSettings) {
    return <MaintenancePage settings={maintenanceSettings} />;
  }

  return <Outlet />;
}

export default MaintenanceGate;
