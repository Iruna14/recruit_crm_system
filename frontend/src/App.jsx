import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import Recruits from "./pages/Recruits";
import Positions from "./pages/Positions";
import Skills from "./pages/Skills";
import Applications from "./pages/Applications";
import Screening from "./pages/Screening";
import Organizations from "./pages/Organizations";
import UsersPage from "./pages/UsersPage";
import Interviews from "./pages/Interviews";
import Profiles from "./pages/Profiles";
import MilitaryData from "./pages/MilitaryData";
import RecruitExtra from "./pages/RecruitExtra";
import Audit from "./pages/Audit";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ПУБЛІЧНІ */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ОСНОВНА ОБОЛОНКА */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* DASHBOARD */}
          <Route
            path="dashboard"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "front_office_recruiter",
                  "back_office_manager",
                  "psychologist",
                  "tcc_worker",
                  "military_unit_worker"
                ]}
              >
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* RECRUITS */}
          <Route
            path="recruits"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "front_office_recruiter",
                  "back_office_manager",
                  "psychologist",
                  "tcc_worker",
                  "military_unit_worker"
                ]}
              >
                <Recruits />
              </ProtectedRoute>
            }
          />

          {/* POSITIONS */}
          <Route
            path="positions"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "military_unit_worker",
                  "front_office_recruiter",
                  "back_office_manager",
                  "tcc_worker"
                ]}
              >
                <Positions />
              </ProtectedRoute>
            }
          />

          {/* SKILLS */}
          <Route
            path="skills"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "back_office_manager"
                ]}
              >
                <Skills />
              </ProtectedRoute>
            }
          />

          {/* APPLICATIONS */}
          <Route
            path="applications"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "front_office_recruiter",
                  "back_office_manager",
                  "tcc_worker",
                  "military_unit_worker"
                ]}
              >
                <Applications />
              </ProtectedRoute>
            }
          />

          {/* SCREENING */}
          <Route
            path="screening"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "front_office_recruiter",
                  "back_office_manager",
                  "psychologist",
                  "tcc_worker",
                  "military_unit_worker"
                ]}
              >
                <Screening />
              </ProtectedRoute>
            }
          />

          {/* ORGANIZATIONS */}
          <Route
            path="organizations"
            element={
              <ProtectedRoute roles={["admin"]}>
                <Organizations />
              </ProtectedRoute>
            }
          />

          {/* USERS */}
          <Route
            path="users"
            element={
              <ProtectedRoute roles={["admin", "organization_manager"]}>
                <UsersPage />
              </ProtectedRoute>
            }
          />

          {/* INTERVIEWS */}
          <Route
            path="interviews"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "back_office_manager"
                ]}
              >
                <Interviews />
              </ProtectedRoute>
            }
          />

          {/* PROFILES */}
          <Route
            path="profiles"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "front_office_recruiter",
                  "back_office_manager"
                ]}
              >
                <Profiles />
              </ProtectedRoute>
            }
          />

          {/* MILITARY DATA */}
          <Route
            path="military-data"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "tcc_worker",
                  "military_unit_worker"
                ]}
              >
                <MilitaryData />
              </ProtectedRoute>
            }
          />

          {/* EXTRA */}
          <Route
            path="recruit-extra"
            element={
              <ProtectedRoute
                roles={[
                  "admin",
                  "organization_manager",
                  "front_office_recruiter",
                  "back_office_manager"
                ]}
              >
                <RecruitExtra />
              </ProtectedRoute>
            }
          />

          {/* AUDIT */}
          <Route
            path="audit"
            element={
              <ProtectedRoute roles={["admin"]}>
                <Audit />
              </ProtectedRoute>
            }
          />

        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;