import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./Navbar";
import Home from "./Home";
import Admin from "./Admin";
import AdminDashboard from "./AdminDashboard";
import Login from "./Login";
import ResultPage from "./ResultPage";
import ClientSignup from "./ClientSignup";
import ClientDashboard from "./ClientDashboard";
import ResultPage2 from "./ResultPage2";

export default function App() {
  return (
    <Router>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/client/dashboard" element={<ClientDashboard/>}/>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<ClientSignup />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/result2" element={<ResultPage2/>}/>
      </Routes>
    </Router>
  );
}
