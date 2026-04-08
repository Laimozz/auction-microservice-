import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from '../constants/authConstants';
import ROUTES from '../constants/routes';
import MainLayout from '../components/MainLayout/MainLayout';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Home from '../pages/home/Home';
import About from '../pages/about/About';
import Profile from '../pages/profile/Profile';
import AuctionList from '../pages/auction/AuctionList';
import AuctionDetail from '../pages/auction/AuctionDetail';
import AddItem from '../pages/items/AddItem';
import MyItems from '../pages/items/MyItems';
import ItemDetail from '../pages/items/ItemDetail';
import MyAuctions from '../pages/auction/MyAuctions';
import MyBidHistory from '../pages/bid/MyBidHistory';
import AdminReviewList from '../pages/admin/AdminReviewList';
import AdminReviewDetail from '../pages/admin/AdminReviewDetail';
import AdminReviewHistory from '../pages/admin/AdminReviewHistory';
import { getAccessToken } from '../utils/authStorage';
import ProtectedRoute from './ProtectedRoute';

const PublicRoute = ({ children }) => {
  const isAuthenticated = !!getAccessToken();
  return isAuthenticated ? <Navigate to={ROUTES.ROOT} replace /> : children;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<PublicRoute><Login /></PublicRoute>} />
        <Route path={ROUTES.REGISTER} element={<PublicRoute><Register /></PublicRoute>} />

        <Route element={<MainLayout />}>
          <Route path={ROUTES.ROOT} element={<Home />} />
          <Route path={ROUTES.ABOUT} element={<About />} />
          <Route path={ROUTES.AUCTIONS} element={<AuctionList />} />
          <Route path={ROUTES.AUCTION_DETAIL} element={<AuctionDetail />} />

          <Route
            path={ROUTES.ADD_ITEM}
            element={<ProtectedRoute><AddItem /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.MY_ITEMS}
            element={<ProtectedRoute><MyItems /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.ITEM_DETAIL}
            element={<ProtectedRoute><ItemDetail /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.MY_AUCTIONS}
            element={<ProtectedRoute><MyAuctions /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.MY_BIDS}
            element={<ProtectedRoute><MyBidHistory /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.PROFILE}
            element={<ProtectedRoute><Profile /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.ADMIN_REVIEW}
            element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminReviewList /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.ADMIN_REVIEW_HISTORY}
            element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminReviewHistory /></ProtectedRoute>}
          />
          <Route
            path={ROUTES.ADMIN_REVIEW_DETAIL}
            element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminReviewDetail /></ProtectedRoute>}
          />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.ROOT} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
