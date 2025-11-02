import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../pages/Layout';
import NotFound from '../pages/NotFound';
import LoginPage from '../features/auth/LoginPage';
import UserPage from '../features/users/UserListPage';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage';
import ResetPasswordPage from '../features/auth/ResetPasswordPage';
import ChangePasswordPage from '../features/auth/ChangePasswordPage';
import { useAuthStore } from '../store/useAuthStore';
import ProductsListPage from '../features/products/ProdcutListPage';
import InventoryMovementsPage from "../features/inventory/InventoryMovementsPage";



function Private({ children }: { children: JSX.Element }) {
  const token = useAuthStore(s => s.accessToken);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Private><Layout /></Private>}>
        <Route path="users" element={<UserPage />} />
        <Route path="products" element={<ProductsListPage />} />
        <Route path="/inventory" element={<InventoryMovementsPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="change-password" element={<ChangePasswordPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
