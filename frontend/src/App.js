import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./component/ProtectedRoute";
import ForgetPassword from "./pages/ForgetPassword";
import Home from "./pages/Home";
import OAuth2Callback from "./pages/OAuth2Callback";

function App() {

  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        pauseOnFocusLoss
        pauseOnHover
        theme="colored"
      />

      <Routes>

        <Route path="/oauth2/callback" element={<OAuth2Callback />} />


        <Route path="/" element={<Home />} />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={<ProtectedRoute> <Dashboard /> </ProtectedRoute>}
        />

        <Route path="/forgot-password" element={<ForgetPassword />} />



      </Routes>

    </BrowserRouter>
  );
}

export default App;