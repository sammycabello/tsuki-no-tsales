'use client';

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { productService } from "@/services/productService";
import { cartService } from "@/services/cartService";
import { reviewService } from "@/services/reviewService";
import { authService } from "@/services/authService";
import { resolveMediaUrl } from "@/services/apiUrl";
import { getTntItemMeta } from "@/lib/tntMeta";
import "./productDetails.css";

export default function ProductDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const productId = params.id as string;

    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [cartQuantity, setCartQuantity] = useState(0);
    const [addingToCart, setAddingToCart] = useState(false);
    const [ratingStats, setRatingStats] = useState({
        average_rating: 0,
        total_reviews: 0,
    });

    const fetchCartItemQuantity = async () => {
        if (!authService.isAuthenticated()) {
            setCartQuantity(0);
            return;
        }
        try {
            const cart = await cartService.getCart();
            const item = cart.items?.find(
                (i: any) => i.productId === parseInt(productId, 10)
            );
            setCartQuantity(item ? item.quantity : 0);
        } catch {
            setCartQuantity(0);
        }
    };

    useEffect(() => {
        if (!productId) return;
        const idNum = parseInt(productId, 10);
        setLoading(true);
        setError(null);

        Promise.all([
            productService.getProductById(idNum),
            reviewService.getProductRating(idNum).catch(() => ({
                average_rating: 0,
                total_reviews: 0,
            })),
        ])
            .then(([prodData, stats]) => {
                setProduct(prodData);
                setRatingStats(stats);
            })
            .catch((err: any) => setError(err.message || "Item not found."))
            .finally(() => setLoading(false));

        fetchCartItemQuantity();
    }, [productId]);

    const showToast = (message: string, type: "success" | "error" = "success") => {
        const toast = document.createElement("div");
        toast.className = `toast-notification ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2800);
    };

    const handleAddToCart = async (goToCart = false) => {
        if (!authService.isAuthenticated()) {
            router.push("/login");
            return;
        }
        setAddingToCart(true);
        try {
            await cartService.addToCart(parseInt(productId, 10), quantity);
            await fetchCartItemQuantity();
            window.dispatchEvent(new Event("cartUpdated"));
            if (goToCart) {
                router.push("/cart");
            } else {
                showToast(`Added "${product.name}" to your cart.`);
            }
        } catch (err: any) {
            showToast(err.message || "Couldn't add item to cart.", "error");
        } finally {
            setAddingToCart(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    if (loading) {
        return (
            <div className="container tnt-detail-status">
                <p>Loading item...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="container tnt-detail-status">
                <p style={{ color: "#d83169", marginBottom: "16px" }}>
                    {error || "Item not found."}
                </p>
                <Link href="/products" className="btn-box">
                    ← Back to items
                </Link>
            </div>
        );
    }

    const meta = getTntItemMeta(product.name);
    const imageSrc = resolveMediaUrl(product.imageUrl);

    return (
        <div className="container tnt-detail-page">
            <div className="tnt-detail-split">
                <div className="tnt-detail-photo-col">
                    <div className="tnt-detail-photo-frame">
                        <img
                            src={imageSrc}
                            alt={product.name}
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = "/images/product.jpeg";
                            }}
                        />
                    </div>
                </div>

                <div className="tnt-detail-info-col">
                    <div className="tnt-seller-bar">
                        <div className="tnt-seller-avatar" aria-hidden="true">
                            ☾
                        </div>
                        <div>
                            <div className="tnt-seller-name">Tsuki</div>
                            <Link href="/products" className="tnt-seller-profile-link">
                                View all items from Tsuki
                            </Link>
                        </div>
                    </div>

                    <div className="tnt-detail-heading">
                        <h1 className="tnt-detail-title">{product.name}</h1>
                        <p className="tnt-detail-price">
                            Price: <strong>${parseFloat(product.price).toFixed(2)}</strong>
                            {" · "}
                            <span>
                                {product.stockQuantity > 0
                                    ? `${product.stockQuantity} in stock`
                                    : "Sold out"}
                            </span>
                        </p>
                        {ratingStats.total_reviews > 0 && (
                            <p className="tnt-detail-rating">
                                ★ {ratingStats.average_rating.toFixed(1)} ({ratingStats.total_reviews}{" "}
                                {ratingStats.total_reviews === 1 ? "review" : "reviews"})
                            </p>
                        )}
                    </div>

                    {product.stockQuantity > 0 && (
                        <div className="tnt-purchase-controls">
                            <div className="tnt-detail-qty">
                                <span>Qty:</span>
                                <button
                                    type="button"
                                    className="btn-box"
                                    disabled={quantity <= 1}
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                >
                                    −
                                </button>
                                <strong className="tnt-detail-qty-val">{quantity}</strong>
                                <button
                                    type="button"
                                    className="btn-box"
                                    disabled={quantity >= product.stockQuantity}
                                    onClick={() =>
                                        setQuantity((q) => Math.min(product.stockQuantity, q + 1))
                                    }
                                >
                                    +
                                </button>
                                {cartQuantity > 0 && (
                                    <Link href="/cart" className="tnt-in-cart-note">
                                        ({cartQuantity} in your cart →)
                                    </Link>
                                )}
                            </div>

                            <button
                                type="button"
                                className="tnt-buy-now-btn"
                                disabled={addingToCart}
                                onClick={() => handleAddToCart(false)}
                            >
                                {addingToCart ? "Adding..." : "Add to cart"}
                            </button>

                            <button
                                type="button"
                                className="tnt-stripe-btn"
                                disabled={addingToCart}
                                onClick={() => handleAddToCart(true)}
                            >
                                Go to cart &amp; pay with Stripe →
                            </button>
                        </div>
                    )}

                    <div className="tnt-spec-list">
                        <div className="tnt-spec-row">
                            <span className="tnt-spec-label">Feeling:</span>
                            <span className="tnt-spec-value">{meta.feeling}</span>
                        </div>
                        <div className="tnt-spec-row">
                            <span className="tnt-spec-label">Size:</span>
                            <span className="tnt-spec-value">{meta.size}</span>
                        </div>
                        <div className="tnt-spec-row">
                            <span className="tnt-spec-label">Condition:</span>
                            <span className="tnt-spec-value">{meta.condition}</span>
                        </div>
                        <div className="tnt-spec-row">
                            <span className="tnt-spec-label">Info:</span>
                            <span className="tnt-spec-value">{product.description}</span>
                        </div>
                        <div className="tnt-spec-row">
                            <span className="tnt-spec-label">Shipping:</span>
                            <span className="tnt-spec-value">{meta.shipping}</span>
                        </div>
                        <div className="tnt-spec-row">
                            <span className="tnt-spec-label">Returns:</span>
                            <span className="tnt-spec-value">{meta.returns}</span>
                        </div>
                        <div className="tnt-spec-row">
                            <span className="tnt-spec-label">Payments:</span>
                            <span className="tnt-spec-value">
                                Card (Stripe Checkout) · ♡ ♥ ♡ ♥ ♡
                            </span>
                        </div>
                    </div>

                    <div className="tnt-protection-notice">
                        <p>
                            * Payments are processed securely through <strong>Stripe</strong>.
                        </p>
                    </div>
                </div>
            </div>

            <section className="tnt-reviews-section">
                <h2 className="tnt-reviews-title">Reviews ({product.reviews?.length || 0})</h2>
                {product.reviews && product.reviews.length > 0 ? (
                    <div className="tnt-reviews-list">
                        {product.reviews.map((review: any) => (
                            <div key={review.id} className="tnt-review-box">
                                <div className="tnt-review-top">
                                    <strong>
                                        {review.username || "Anonymous"} · {"★".repeat(review.rating)}
                                    </strong>
                                    <span>{formatDate(review.createdAt)}</span>
                                </div>
                                <p>{review.comment}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="tnt-no-reviews">No reviews yet.</p>
                )}
            </section>
        </div>
    );
}
