import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MainLayout } from './layouts/MainLayout';
import { AdminLayout } from './layouts/AdminLayout';

// ─── Public Pages ────────────────────────────────────────────
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { ProductDetail } from './pages/ProductDetail';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Account } from './pages/Account';
import { Categories } from './pages/Categories';
import { Education } from './pages/Education';
import { Compare } from './pages/Compare';
import { Contact } from './pages/Contact';
import { Shipping } from './pages/Shipping';
import { Returns } from './pages/Returns';
import { Wishlist } from './pages/Wishlist';
import Search from './pages/Search';
import Deals from './pages/Deals';
import Security from './pages/Security';
import ProfileSettings from './pages/ProfileSettings';
import About from './pages/About';
import FAQ from './pages/FAQ';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import { Trending } from './pages/Trending';
import { MyReviews } from './pages/MyReviews';

// ─── Admin Pages ─────────────────────────────────────────────
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminDeals } from './pages/admin/AdminDeals';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminCategories } from './pages/admin/AdminCategories';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderTracking from './pages/OrderTracking';
import AIAssistant from './pages/AIAssistant';
import AdminInventory from './pages/admin/AdminInventory';
import AdminReturns from './pages/admin/AdminReturns';
import AdminAIControl from './pages/admin/AdminAIControl';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminFraud from './pages/admin/AdminFraud';
import AdminRoles from './pages/admin/AdminRoles';
import AdminLogs from './pages/admin/AdminLogs';
import AdminMessages from './pages/admin/AdminMessages';
import AdminAccount from './pages/admin/AdminAccount';
import { AdminShipping } from './pages/admin/AdminShipping';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* ─── Auth Routes (Clean / No Sidebar / No Navbar) ───── */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* ─── Public / Customer Routes ───────────────────────── */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/product/:slug" element={<ProductDetail />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/order-confirmation" element={<OrderConfirmation />} />
                    <Route path="/track-order" element={<OrderTracking />} />
                    <Route path="/ai-assistant" element={<AIAssistant />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/education" element={<Education />} />
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/shipping" element={<Shipping />} />
                    <Route path="/returns" element={<Returns />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/search" element={<Search />} />
                    <Route path="/deals" element={<Deals />} />
                    <Route path="/security" element={<Security />} />
                    <Route path="/profile" element={<ProfileSettings />} />
                    <Route path="/settings" element={<ProfileSettings />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/trending" element={<Trending />} />
                    <Route path="/reviews" element={<MyReviews />} />

                    {/* Account (auth‑protected inside the component) */}
                    <Route path="/account" element={<Account />} />
                    <Route path="/account/orders" element={<Account />} />
                </Route>

                {/* ─── Admin Routes ────────────────────────────────────── */}
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="account" element={<AdminAccount />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="inventory" element={<AdminInventory />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="returns" element={<AdminReturns />} />
                    <Route path="shipping" element={<AdminShipping />} />
                    <Route path="customers" element={<AdminCustomers />} />
                    <Route path="analytics" element={<AdminAnalytics />} />
                    <Route path="ai-recs" element={<AdminAIControl />} />
                    <Route path="notifications" element={<AdminNotifications />} />
                    <Route path="messages" element={<AdminMessages />} />
                    <Route path="fraud" element={<AdminFraud />} />
                    <Route path="roles" element={<AdminRoles />} />
                    <Route path="logs" element={<AdminLogs />} />
                    <Route path="deals" element={<AdminDeals />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="settings" element={<AdminSettings />} />
                </Route>

                {/* ─── Fallback ────────────────────────────────────────── */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '14px',
                        fontWeight: 500,
                        padding: '12px 16px',
                        boxShadow: 'var(--shadow-md)'
                    }
                }}
            />
        </BrowserRouter>
    );
}

export default App;
