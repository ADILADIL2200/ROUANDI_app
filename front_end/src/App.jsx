import { Routes, Route, useLocation } from "react-router-dom";
import Login from "./cmponents/Login";
import Profile from "./cmponents/dashbord/Profile";
import Responsable from "./cmponents/dashbord/Responsable";
import UserSpace from "./cmponents/dashbord/UserSpace";
import CreateIntervention from "./cmponents/dashbord/CreateIntervention";
import ProtectedRoute from "./cmponents/dashbord/ProtectedRoute";
import RoleRoute from "./cmponents/dashbord/RoleRoute";
import Navbar from "./cmponents/dashbord/Navbar";

function App() {
  const location = useLocation();

  // hide navbar on login page
  const hideNavbar = location.pathname === "/login";

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Admin */}
        <Route
          path="/administrateur"
          element={
            <RoleRoute allowedRole="administrateur">
              <Profile />
            </RoleRoute>
          }
        />

        {/* Responsable */}
        <Route
          path="/responsable"
          element={
            <RoleRoute allowedRole="responsable_site">
              <Responsable />
            </RoleRoute>
          }
        />

        {/* User */}
        <Route
          path="/UserSpace"
          element={
            <RoleRoute allowedRole="utilisateur">
              <UserSpace />
            </RoleRoute>
          }
        />

        {/* Protected */}
        <Route
          path="/interventions/create"
          element={
            <ProtectedRoute>
              <CreateIntervention />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;