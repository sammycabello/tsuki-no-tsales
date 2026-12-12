'use client';

import Link from "next/link";
import TntMark from "@/components/TntMark";
import "./footer.css";

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="tnt-footer">
            <div className="container">
                <div className="tnt-footer-grid">
                    <div className="tnt-footer-col">
                        <p className="tnt-footer-title">
                            Tsuki No Tsales <TntMark />
                        </p>
                        <p className="tnt-footer-note">
                            End-of-year garage sale. Clearing out the bad feelings before the
                            calendar flips.
                        </p>
                        <p className="tnt-footer-copy">
                            &copy; {currentYear} Tsuki No Tsales
                        </p>
                    </div>

                    <div className="tnt-footer-col">
                        <p className="tnt-footer-title">Links</p>
                        <ul className="tnt-footer-list">
                            <li>
                                <Link href="/">Home</Link>
                            </li>
                            <li>
                                <Link href="/products">All items</Link>
                            </li>
                            <li>
                                <Link href="/categories">Categories</Link>
                            </li>
                            <li>
                                <Link href="/cart">Cart</Link>
                            </li>
                            <li>
                                <Link href="/orders">My orders</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="tnt-footer-col">
                        <p className="tnt-footer-title">Seller</p>
                        <ul className="tnt-footer-list">
                            <li>
                                <Link href="/products">Tsuki (Moon)</Link>
                            </li>
                            <li>
                                <Link href="/login">Log in</Link>
                            </li>
                            <li>
                                <Link href="/register">Sign up</Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    );
}
