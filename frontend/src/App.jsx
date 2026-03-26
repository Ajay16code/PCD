import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import About from './pages/About'
import Predict from './pages/Predict'
import Insights from './pages/Insights'
import Report from './pages/Report'
import Help from './pages/Help'
import DoctorDashboard from './pages/DoctorDashboard'
import './styles/App.css'

export default function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/report" element={<Report />} />
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/help" element={<Help />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

function Footer() {
  const currentYear = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>&copy; {currentYear} PCD AI Detection System. All rights reserved.</p>
        <p className="footer-disclaimer">
          This system is for educational and diagnostic support purposes. Always consult qualified healthcare professionals.
        </p>
      </div>
    </footer>
  )
}
