import { Outlet } from 'react-router-dom';
import Navbar from '../components/ui/Navbar';
import Footer from '../components/ui/Footer';
import TrailerModal from '../components/ui/TrailerModal';
import MovieDetailsModal from '../components/ui/MovieDetailsModal';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <TrailerModal />
      <MovieDetailsModal />
    </div>
  );
}
