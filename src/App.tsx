import { Routes, Route } from 'react-router-dom'
import Splash from './pages/splash'
import SignUp from './pages/auth/signup'
import Login from './pages/auth/login'
import Profile from './pages/auth/profile'
import Home from './pages/students/home'
import BrowseResults from './pages/students/browseresults'
import HostelDetails from './pages/students/hosteldetails'
import Book from './pages/students/book'
import PaymentCallback from './pages/students/payment-callback'
import NotFound from './pages/notfound'

function App() {
  return (
    <Routes>
      {/* Landing / Auth */}
      <Route path="/" element={<Splash />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/login" element={<Login />} />
      <Route path="/profile" element={<Profile />} />

      {/* Student Portal */}
      <Route path="/home" element={<Home />} />
      <Route path="/browse" element={<BrowseResults />} />
      <Route path="/hostel/:id" element={<HostelDetails />} />
      <Route path="/book/:id" element={<Book />} />
      <Route path="/payment/callback" element={<PaymentCallback />} />
      <Route path="/bookings" element={<Profile />} />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
