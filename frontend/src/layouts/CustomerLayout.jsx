
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function CustomerLayout() {
  return (
    <div className="customer-layout d-flex flex-column min-vh-100">

      <Navbar />

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <Footer />

    </div>
  );
}

export default CustomerLayout;
