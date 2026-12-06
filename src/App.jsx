import { useEffect, useRef, useState } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { EventModal } from './components/EventModal';
import { Home } from './pages/Home';
import { MensSection } from './pages/MensSection';
import { Builder } from './pages/Builder';
import { Checkout } from './pages/Checkout';
import { OrderSuccess } from './pages/OrderSuccess';
import { Admin } from './pages/Admin';
import { Account } from './pages/Account';
import { ProductDetails } from './pages/ProductDetails';
import { Favorites } from './pages/Favorites';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { ForHer } from './pages/ForHer';
import { isOrderApiEnabled } from './lib/orderApi';
import { useAuthStore } from './store/useAuthStore';
import { useFavoritesStore } from './store/useFavoritesStore';
import { fetchAccountFavorites, fetchProducts, replaceAccountFavorites } from './lib/orderApi';

const AuthBootstrap = () => {
  const token = useAuthStore((state) => state.token);
  const refreshSession = useAuthStore((state) => state.refreshSession);

  useEffect(() => {
    if (token && isOrderApiEnabled) refreshSession();
  }, [token, refreshSession]);

  return null;
};

const FavoritesBootstrap = () => {
  const token = useAuthStore((state) => state.token);
  const userId = useAuthStore((state) => state.user?.id || '');
  const favoriteIds = useFavoritesStore((state) => state.favoriteIds);
  const ownerId = useFavoritesStore((state) => state.ownerId);
  const [readyUserId, setReadyUserId] = useState('');
  const syncQueue = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    setReadyUserId('');

    if (!isOrderApiEnabled) return undefined;
    if (!token || !userId) {
      if (useFavoritesStore.getState().ownerId) {
        useFavoritesStore.getState().clearAccountFavorites();
      }
      return undefined;
    }

    const loadAndMerge = async () => {
      const [favoritesResult, productsResult] = await Promise.allSettled([
        fetchAccountFavorites(token),
        fetchProducts(),
      ]);
      if (!active) return;

      const remoteIds = favoritesResult.status === 'fulfilled' ? favoritesResult.value : [];
      const activeProductIds = productsResult.status === 'fulfilled'
        ? new Set(productsResult.value.map((product) => product.id))
        : null;
      const current = useFavoritesStore.getState();
      const localIds = current.ownerId && current.ownerId !== userId ? [] : current.favoriteIds;
      const validIds = (ids) => activeProductIds ? ids.filter((id) => activeProductIds.has(id)) : ids;
      const mergedIds = [...new Set([...validIds(remoteIds), ...validIds(localIds)])];
      current.setForOwner(userId, mergedIds);
      setReadyUserId(userId);
    };

    loadAndMerge();
    return () => { active = false; };
  }, [token, userId]);

  useEffect(() => {
    if (!isOrderApiEnabled || !token || !userId || readyUserId !== userId || ownerId !== userId) return;
    const snapshot = [...favoriteIds];
    syncQueue.current = syncQueue.current
      .catch(() => {})
      .then(() => replaceAccountFavorites(token, snapshot))
      .catch(() => {});
  }, [favoriteIds, ownerId, readyUserId, token, userId]);

  return null;
};

export default function App() {
  return (
    <Router>
      <AuthBootstrap />
      <FavoritesBootstrap />
      <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/builder" element={<Builder />} />
            <Route path="/mens" element={<MensSection />} />
            <Route path="/for-her" element={<ForHer />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order/:id" element={<OrderSuccess />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        <Footer />
        {/* Одно модальное окно на всё приложение */}
        <EventModal />
      </div>
    </Router>
  );
}
