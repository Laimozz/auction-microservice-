import { Outlet } from 'react-router-dom';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import './MainLayout.css';

/**
 * MainLayout — layout dùng chung cho các trang protected
 *
 * Cấu trúc:  Header | <children> | Footer
 *
 * Cách dùng trong AppRouter:
 *   <Route path={ROUTES.PROFILE} element={
 *     <ProtectedRoute>
 *       <MainLayout><Profile /></MainLayout>
 *     </ProtectedRoute>
 *   } />
 */
const MainLayout = () => {
  return (
    <div className="main-layout">
      <Header />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
