import React, { useState, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
// import { IRobot } from './type';
import Robots from './features/robots/Robots';
import TestRobotForm from './tests/TestRobotForm';
import MissionPage from './features/missions/MissionPage';
import Locations from './features/locations/Locations';
import MissionsMapPage from './features/missions/MissionsMapPage';
import AlertPage from './features/alertes/AlertPage';
import { Dashboard } from '@mui/icons-material';
import DashboardPage from './features/dashboard/DashboardPage';
import RobotDetailPage from './features/robots/RobotDetailPage';
import MissionDetailPage from './features/missions/MissionDetailPage';
import AlertDetailsPage from './features/alertes/AlertDetailsPage';
import { UsersPage } from './features/User/UserPage';
import PermissionsPage from './features/Roles/PermissionPage';

import { useAppDispatch } from "./app/hooks";
import { loadMeAsync } from "./features/auth/authSlice";
import { SigninPage } from './features/User/SigninPage';
import ProtectedRoute from './routes/ProtectedRoute';
import CitizenReportsPage from './features/citizen-reports/CitizenReportsPage';
import OpenDataPortalPage from './features/open-data/OpenDataPortalPage';

function App() {
  const [apiStatus, setApiStatus] = useState('Test en cours...');
  const [robots, setRobots] = useState<IRobot[]>([]);

  const dispatch = useAppDispatch();

  // ✅ ADD THIS EFFECT (SESSION RESTORE)
  useEffect(() => {
    if (localStorage.getItem("sira_tanga_token")) {
      dispatch(loadMeAsync());
    }
  }, [dispatch]);



  return (
    // <BrowserRouter>
    //   <MainLayout>
    //     <Routes>
    //       <Route path="/login" element={<SigninPage />} />
    //       <Route
    //         path="/robots"
    //         element={<Robots />}
    //       />
    //       <Route
    //         path="/robots/details/:id"
    //         element={<RobotDetailPage />}
    //       />
    //       <Route
    //         path="/dashboard"
    //         element={<DashboardPage />}
    //       />
    //       <Route
    //         path="/missions"
    //         element={<MissionPage />}
    //       />
    //       <Route
    //         path="/missions/details/:id"
    //         element={<MissionDetailPage />}
    //       />
    //       <Route
    //         path="/map"
    //         element={<MissionsMapPage />}
    //       />
    //       <Route
    //         path="/alerts"
    //         element={<AlertPage />}
    //       />
    //       <Route
    //         path="/users"
    //         element={<UsersPage />}
    //       />
    //       <Route
    //         path="/permissions"
    //         element={<PermissionsPage />}
    //       />
    //       <Route
    //         path="/alerts/details/:id"
    //         element={<AlertDetailsPage />}
    //       />
    //       <Route path="/locations" element={<Locations />} />
    //       <Route path="/test-robot-api" element={<TestRobotForm />} />
    //     </Routes>
    //   </MainLayout>
    // </BrowserRouter>



    <BrowserRouter>
      <Routes>

        {/* ✅ ROUTE PUBLIQUE */}
        <Route path="/login" element={<SigninPage />} />

        {/* ✅ ZONE PROTÉGÉE */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/robots" element={<Robots />} />
          <Route path="/robots/details/:id" element={<RobotDetailPage />} />

          <Route path="/missions" element={<MissionPage />} />
          <Route path="/missions/details/:id" element={<MissionDetailPage />} />

          <Route path="/alerts" element={<AlertPage />} />
          <Route path="/alerts/details/:id" element={<AlertDetailsPage />} />

          <Route path="/map" element={<MissionsMapPage />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/permissions" element={<PermissionsPage />} />

          <Route path="/test-robot-api" element={<TestRobotForm />} />
          // Dans votre App.tsx, à l'intérieur du ProtectedRoute
          <Route path="/open-data" element={<OpenDataPortalPage />} />
          <Route path="/citizen-reports" element={<CitizenReportsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;