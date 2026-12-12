'use client';

import { authService } from "@/services/authService";
import { cartService } from "@/services/cartService";
import { BRANDING_URLS } from "@/services/apiUrl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import "./navbar.css";

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [cartCount, setCartCount] = useState(0);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [showAccountMenu, setShowAccountMenu] = useState(false);

    const updateAuthState = () => {
        setIsLoggedIn(!!authService.getToken());
        setUserRole(authService.getUserRole());
    };

    const fetchCartCount = async () => {
        if (!authService.isAuthenticated()) {
            setCartCount(0);
            return;
        }
        try {
            const cart = await cartService.getCart();
            setCartCount(cart.totalQuantity || 0);
        } catch {
            setCartCount(0);
        }
    };

    useEffect(() => {
        updateAuthState();
        fetchCartCount();

        const handleSync = () => {
            updateAuthState();
            fetchCartCount();
        };

        window.addEventListener("storage", handleSync);
        window.addEventListener("authChange", handleSync);
        window.addEventListener("cartUpdated", fetchCartCount);

        return () => {
            window.removeEventListener("storage", handleSync);
            window.removeEventListener("authChange", handleSync);
            window.removeEventListener("cartUpdated", fetchCartCount);
        };
    }, []);

    const handleLogout = () => {
        authService.logout();
        setIsLoggedIn(false);
        setUserRole(null);
        setCartCount(0);
        setShowAccountMenu(false);

        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(
            new CustomEvent("authChange", {
                detail: { isAuthenticated: false, role: null },
            })
        );
        window.dispatchEvent(new Event("cartUpdated"));
        router.push("/");
    };

    return (
        <header className="tnt-header">
            <div className="tnt-logo-wrap">
                <Link href="/" className="tnt-logo-link">
                    <img
                        src={BRANDING_URLS.logoBanner}
                        alt="Tsuki no Tsales - Garage Sales"
                        className="tnt-logo-banner-img"
                    />
                </Link>
            </div>

            <nav className="tnt-fixed-nav" aria-label="Main navigation">
                <Link
                    href="/"
                    className={`btn-box ${pathname === "/" ? "tnt-nav-active" : ""}`}
                >
                    Home
                </Link>
                <Link
                    href="/products"
                    className={`btn-box ${pathname.startsWith("/products") ? "tnt-nav-active" : ""}`}
                >
                    Items
                </Link>
                <Link
                    href="/categories"
                    className={`btn-box ${pathname === "/categories" ? "tnt-nav-active" : ""}`}
                >
                    Categories
                </Link>
                <Link
                    href="/cart"
                    className={`btn-box ${pathname === "/cart" ? "tnt-nav-active" : ""}`}
                >
                    Cart{cartCount > 0 ? ` (${cartCount})` : ""}
                </Link>

                <div
                    className="tnt-nav-dropdown"
                    onMouseEnter={() => setShowAccountMenu(true)}
                    onMouseLeave={() => setShowAccountMenu(false)}
                >
                    <button
                        type="button"
                        className="btn-box"
                        aria-expanded={showAccountMenu}
                        onClick={() => setShowAccountMenu((prev) => !prev)}
                    >
                        {isLoggedIn ? "Account ▾" : "Log in ▾"}
                    </button>

                    {showAccountMenu && (
                        <div className="tnt-nav-dropdown-menu">
                            {!isLoggedIn ? (
                                <>
                                    <Link
                                        href="/login"
                                        className="btn-box"
                                        onClick={() => setShowAccountMenu(false)}
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="btn-box"
                                        onClick={() => setShowAccountMenu(false)}
                                    >
                                        Sign up
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/orders"
                                        className="btn-box"
                                        onClick={() => setShowAccountMenu(false)}
                                    >
                                        My orders
                                    </Link>
                                    <Link
                                        href="/profile"
                                        className="btn-box"
                                        onClick={() => setShowAccountMenu(false)}
                                    >
                                        Profile
                                    </Link>
                                    {userRole === "ADMIN" && (
                                        <Link
                                            href="/admin/dashboard"
                                            className="btn-box"
                                            onClick={() => setShowAccountMenu(false)}
                                        >
                                            Admin
                                        </Link>
                                    )}
                                    {userRole === "DELIVERY" && (
                                        <Link
                                            href="/delivery"
                                            className="btn-box"
                                            onClick={() => setShowAccountMenu(false)}
                                        >
                                            Delivery
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        className="btn-box tnt-logout-btn"
                                        onClick={handleLogout}
                                    >
                                        Log out
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </nav>
        </header>
    );
}
