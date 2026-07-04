import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Services from "./pages/client/Services";
import BookAppointment from "./pages/client/BookAppointment";
import MyAppointments from "./pages/client/MyAppointments";

import AdminAppointments from "./pages/admin/AdminAppointments";
import AdminServices from "./pages/admin/AdminServices";
import AdminHairdressers from "./pages/admin/AdminHairdressers";
import AdminClients from "./pages/admin/AdminClients";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/connexion" element={<Login />} />
        <Route path="/inscription" element={<Register />} />
        <Route path="/services" element={<Services />} />

        <Route
          path="/reserver"
          element={
            <ProtectedRoute role="client">
              <BookAppointment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mes-rendez-vous"
          element={
            <ProtectedRoute role="client">
              <MyAppointments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminAppointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute role="admin">
              <AdminServices />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/coiffeurs"
          element={
            <ProtectedRoute role="admin">
              <AdminHairdressers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/clients"
          element={
            <ProtectedRoute role="admin">
              <AdminClients />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}

export default App;
