import Coupons from "./pages/Coupons";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";

import { lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";
import { BookOpen, ShoppingBag } from "lucide-react";
import { useBag } from "./state/bag";
import Bag from "./pages/Bag";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/libre-baskerville/latin-400.css";
import "./style.css";
import "./flow.css";
const Catalogue = lazy(() => import("./pages/Catalogue"));
function App() {
  const { notice, dismiss, validate } = useBag();
  useEffect(() => {
    validate();
    const check = () => {
      if (useBag.getState().coupon) validate();
    };
    const timer = setInterval(check, 30000);
    window.addEventListener("focus", check);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", check);
    };
  }, [validate]);
  const count = useBag((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const { pathname } = useLocation();
  useEffect(() => {
    document.querySelector("main")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <header>
        <nav>
          <Link to="/">
            <BookOpen />
            The Unbound Volume
          </Link>
          <Link to="/bag" aria-label={`My Bag ${count}`}>
            <ShoppingBag />
            <span>My Bag</span>
            <strong aria-live="polite">{count}</strong>
          </Link>
        </nav>
      </header>
      <main tabIndex={-1}>
        {notice && (
          <div role="alert" className="notice">
            {notice}
            <button className="plain" onClick={dismiss}>
              Dismiss
            </button>
          </div>
        )}
        <Suspense fallback={<p role="status">Loading the catalogue…</p>}>
          <Routes>
            <Route path="/" element={<Catalogue />} />
            <Route path="/bag" element={<Bag />} />
            <Route path="/coupons" element={<Coupons />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Success />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer>Made with ❤️ by Prasanna Rajan</footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
