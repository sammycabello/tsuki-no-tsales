'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cartService } from "@/services/cartService";
import { authService } from "@/services/authService";
import { resolveMediaUrl } from "@/services/apiUrl";
import "./cart.css";

export default function CartPage() {
    const router = useRouter();
    const [cart, setCart] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            router.push("/login");
            return;
        }
        fetchCart();
    }, [router]);

    const fetchCart = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await cartService.getCart();
            setCart(data);
        } catch (err: any) {
            setError(err.message || "Couldn't load your cart.");
        } finally {
            setLoading(false);
        }
    };

    const updateNavbarCartCount = () => {
        window.dispatchEvent(new Event("cartUpdated"));
    };

    const handleAddOne = async (productId: number) => {
        setUpdating(true);
        try {
            await cartService.addToCart(productId, 1);
            await fetchCart();
            updateNavbarCartCount();
        } catch (err: any) {
            setError(err.message || "Couldn't update cart.");
        } finally {
            setUpdating(false);
        }
    };

    const handleRemoveOne = async (productId: number) => {
        setUpdating(true);
        try {
            await cartService.decrementItem(productId);
            await fetchCart();
            updateNavbarCartCount();
        } catch (err: any) {
            setError(err.message || "Couldn't update cart.");
        } finally {
            setUpdating(false);
        }
    };

    const handleRemoveItem = async (productId: number) => {
        setUpdating(true);
        try {
            await cartService.removeItem(productId);
            await fetchCart();
            updateNavbarCartCount();
        } catch (err: any) {
            setError(err.message || "Couldn't remove item.");
        } finally {
            setUpdating(false);
        }
    };

    const handleClearCart = async () => {
        if (!confirm("Clear everything from your cart?")) return;
        setUpdating(true);
        try {
            await cartService.clearCart();
            await fetchCart();
            updateNavbarCartCount();
        } catch (err: any) {
            setError(err.message || "Couldn't clear cart.");
        } finally {
            setUpdating(false);
        }
    };

    const handleCheckout = async () => {
        setUpdating(true);
        setError("");
        try {
            const result = await cartService.checkout();
            if (result.checkoutUrl) {
                window.location.href = result.checkoutUrl;
            } else {
                router.push("/orders");
            }
        } catch (err: any) {
            setError(err.message || "Couldn't start Stripe checkout.");
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="container tnt-cart-status">
                <p>Loading cart...</p>
            </div>
        );
    }

    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <div className="container tnt-cart-status">
                <h1 className="tnt-section-title">Cart</h1>
                <p style={{ marginBottom: "20px" }}>Your cart is empty.</p>
                <Link href="/products" className="btn-box">
                    Browse items →
                </Link>
            </div>
        );
    }

    return (
        <div className="container tnt-cart-page">
            <h1 className="tnt-section-title">Cart ({cart.totalQuantity})</h1>

            {error && (
                <div className="tnt-cart-error">
                    <strong>Error:</strong> {error}
                </div>
            )}

            <div className="tnt-cart-layout">
                <div className="tnt-cart-items-col">
                    <table className="tnt-cart-table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Price</th>
                                <th>Qty</th>
                                <th>Subtotal</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {cart.items.map((item: any) => (
                                <tr key={item.id}>
                                    <td>
                                        <div className="tnt-cart-prod">
                                            <img
                                                src={resolveMediaUrl(item.productImage)}
                                                alt={item.productName}
                                                className="tnt-cart-thumb"
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.src = "/images/product.jpeg";
                                                }}
                                            />
                                            <Link
                                                href={`/products/${item.productId}`}
                                                className="tnt-cart-prod-name"
                                            >
                                                {item.productName}
                                            </Link>
                                        </div>
                                    </td>
                                    <td>${parseFloat(item.productPrice).toFixed(2)}</td>
                                    <td>
                                        <div className="tnt-cart-qty">
                                            <button
                                                type="button"
                                                className="btn-box"
                                                disabled={updating}
                                                onClick={() => handleRemoveOne(item.productId)}
                                            >
                                                −
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button
                                                type="button"
                                                className="btn-box"
                                                disabled={updating}
                                                onClick={() => handleAddOne(item.productId)}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </td>
                                    <td>
                                        <strong>${parseFloat(item.subtotal).toFixed(2)}</strong>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="tnt-remove-link"
                                            disabled={updating}
                                            onClick={() => handleRemoveItem(item.productId)}
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="tnt-cart-bottom-actions">
                        <button
                            type="button"
                            className="btn-box"
                            disabled={updating}
                            onClick={handleClearCart}
                        >
                            Clear cart
                        </button>
                        <Link href="/products" className="btn-box">
                            ← Keep browsing
                        </Link>
                    </div>
                </div>

                <aside className="tnt-cart-summary">
                    <h2 className="tnt-summary-title">Order summary</h2>
                    <div className="tnt-summary-row">
                        <span>Items ({cart.totalQuantity})</span>
                        <span>${parseFloat(cart.totalPrice).toFixed(2)}</span>
                    </div>
                    <div className="tnt-summary-row">
                        <span>Shipping</span>
                        <span>Free</span>
                    </div>
                    <div className="tnt-summary-row tnt-summary-total">
                        <span>Total</span>
                        <span>${parseFloat(cart.totalPrice).toFixed(2)}</span>
                    </div>

                    <button
                        type="button"
                        className="tnt-checkout-btn"
                        disabled={updating || cart.items.length === 0}
                        onClick={handleCheckout}
                    >
                        {updating ? "Opening Stripe..." : "Pay with Stripe"}
                    </button>

                    <p className="tnt-stripe-note">
                        * Checkout powered by <strong>Stripe</strong>.
                    </p>
                </aside>
            </div>
        </div>
    );
}
