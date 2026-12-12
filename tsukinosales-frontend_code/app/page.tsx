'use client';

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { cartService } from "@/services/cartService";
import { authService } from "@/services/authService";
import { resolveMediaUrl } from "@/services/apiUrl";
import { getTntItemMeta } from "@/lib/tntMeta";
import TntMark from "@/components/TntMark";
import "./home.css";

const HOME_BANNERS = [
    {
        title: (
            <>
                ★ Year-end clearout · Tsuki No Tsales <TntMark /> ★
            </>
        ),
        sub: "Everything goes before January. Checkout handled by Stripe.",
    },
    {
        title: (
            <>
                ☾ Second box from the garage · <TntMark /> ☾
            </>
        ),
        sub: "Still cleaning out old habits, broken drafts, and 3 AM noise.",
    },
    {
        title: (
            <>
                ✦ Final shelf · No emotional returns ✦
            </>
        ),
        sub: "Take what you want off my hands and leave room for next year.",
    },
];

export default function Home() {
    const router = useRouter();
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [cartItemsMap, setCartItemsMap] = useState<Record<number, number>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCartItems = async () => {
        if (!authService.isAuthenticated()) {
            setCartItemsMap({});
            return;
        }
        try {
            const cart = await cartService.getCart();
            const map: Record<number, number> = {};
            cart.items?.forEach((item: any) => {
                map[item.productId] = item.quantity;
            });
            setCartItemsMap(map);
        } catch {
            setCartItemsMap({});
        }
    };

    useEffect(() => {
        categoryService
            .getCategories()
            .then((data) => setCategories(data || []))
            .catch(() => setCategories([]));

        fetchCartItems();
        window.addEventListener("cartUpdated", fetchCartItems);
        window.addEventListener("authChange", fetchCartItems);
        return () => {
            window.removeEventListener("cartUpdated", fetchCartItems);
            window.removeEventListener("authChange", fetchCartItems);
        };
    }, []);

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError(null);
        productService
            .getProducts(selectedCategory || undefined)
            .then((data) => {
                if (active) setProducts(data || []);
            })
            .catch((err: any) => {
                if (active) setError(err.message || "Couldn't load the garage sale items.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [selectedCategory]);

    const showToast = (message: string, type: "success" | "error" = "success") => {
        const toast = document.createElement("div");
        toast.className = `toast-notification ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2800);
    };

    const handleAddToCart = async (product: any) => {
        if (!authService.isAuthenticated()) {
            router.push("/login");
            return;
        }
        try {
            await cartService.addToCart(product.id, 1);
            await fetchCartItems();
            window.dispatchEvent(new Event("cartUpdated"));
            showToast(`Added "${product.name}" to your cart.`);
        } catch (err: any) {
            showToast(err.message || "Couldn't add item to cart.", "error");
        }
    };

    const handleUpdateQty = async (productId: number, delta: number) => {
        try {
            if (delta > 0) {
                await cartService.addToCart(productId, 1);
            } else {
                await cartService.decrementItem(productId);
            }
            await fetchCartItems();
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err: any) {
            showToast(err.message || "Couldn't update cart.", "error");
        }
    };

    const productChunks: any[][] = [];
    for (let i = 0; i < products.length; i += 6) {
        productChunks.push(products.slice(i, i + 6));
    }

    return (
        <div className="container tnt-home">
            <h1 className="tnt-section-title">Items</h1>

            <p className="tnt-manifesto">
                <strong>Tsuki&apos;s</strong> year-end garage sale. I had a rough one, so I packed
                all the bad feelings into used junk and put a price tag on them. Take whatever you
                want.
            </p>

            {categories.length > 0 && (
                <div className="tnt-category-strip" role="navigation" aria-label="Filter by category">
                    <button
                        type="button"
                        className={`tnt-cat-link ${selectedCategory === null ? "active" : ""}`}
                        onClick={() => setSelectedCategory(null)}
                    >
                        All
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            className={`tnt-cat-link ${selectedCategory === cat.id ? "active" : ""}`}
                            onClick={() => setSelectedCategory(cat.id)}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            )}

            {loading ? (
                <p className="tnt-status-msg">Unpacking boxes...</p>
            ) : error ? (
                <div className="tnt-status-msg tnt-error-box">
                    <p>{error}</p>
                    <p className="tnt-status-hint">
                        Make sure the FastAPI backend is running on{" "}
                        <code>http://localhost:8084</code>.
                    </p>
                </div>
            ) : products.length === 0 ? (
                <p className="tnt-status-msg">
                    Nothing left in this box. All sold.
                </p>
            ) : (
                productChunks.map((chunk, chunkIdx) => {
                    const banner = HOME_BANNERS[chunkIdx % HOME_BANNERS.length];
                    return (
                        <Fragment key={`chunk-${chunkIdx}`}>
                            <div className="tnt-products-grid">
                                {chunk.map((product) => {
                                    const meta = getTntItemMeta(product.name);
                                    const qtyInCart = cartItemsMap[product.id] || 0;
                                    return (
                                        <article key={product.id} className="tnt-product-card">
                                            <Link
                                                href={`/products/${product.id}`}
                                                className="tnt-product-image-link"
                                            >
                                                <div className="tnt-product-image-frame">
                                                    <img
                                                        src={resolveMediaUrl(product.imageUrl)}
                                                        alt={product.name}
                                                        onError={(e) => {
                                                            const target = e.target as HTMLImageElement;
                                                            target.src = "/images/product.jpeg";
                                                        }}
                                                    />
                                                </div>
                                            </Link>

                                            <div className="tnt-product-meta">
                                                <Link
                                                    href={`/products/${product.id}`}
                                                    className="tnt-product-name"
                                                >
                                                    {product.name}
                                                </Link>
                                                <span className="tnt-product-seller">
                                                    {meta.feeling} · Stock: {product.stockQuantity}
                                                </span>
                                                <p className="tnt-product-price">
                                                    Price: <strong>${parseFloat(product.price).toFixed(2)}</strong>
                                                </p>

                                                <div className="tnt-card-actions">
                                                    {qtyInCart > 0 ? (
                                                        <div className="tnt-qty-row">
                                                            <button
                                                                type="button"
                                                                className="btn-box"
                                                                onClick={() => handleUpdateQty(product.id, -1)}
                                                            >
                                                                −
                                                            </button>
                                                            <span className="tnt-qty-num">{qtyInCart}</span>
                                                            <button
                                                                type="button"
                                                                className="btn-box"
                                                                disabled={qtyInCart >= product.stockQuantity}
                                                                onClick={() => handleUpdateQty(product.id, 1)}
                                                            >
                                                                +
                                                            </button>
                                                            <Link href="/cart" className="tnt-inline-cart-link">
                                                                View cart →
                                                            </Link>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="tnt-card-add-btn"
                                                            disabled={product.stockQuantity === 0}
                                                            onClick={() => handleAddToCart(product)}
                                                        >
                                                            {product.stockQuantity === 0
                                                                ? "Sold out"
                                                                : "Add to cart"}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            {chunk.length === 6 && (
                                <div className="tnt-retro-ad">
                                    <p className="tnt-retro-ad-title">{banner.title}</p>
                                    <p className="tnt-retro-ad-sub">{banner.sub}</p>
                                </div>
                            )}
                        </Fragment>
                    );
                })
            )}
        </div>
    );
}
