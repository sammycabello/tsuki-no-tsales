'use client';

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { categoryService } from "@/services/categoryService";
import "./categoriesPage.css";

export default function CategoriesPage() {
    return (
        <Suspense fallback={<CategoryFallback />}>
            <CategoriesPageContent />
        </Suspense>
    );
}

function CategoryFallback() {
    return (
        <div className="container">
            <div className="categories-container">
                <div className="categories-header">
                    <h1>Categories</h1>
                    <p>Loading boxes...</p>
                </div>
            </div>
        </div>
    );
}

function CategoriesPageContent() {
    const [categories, setCategories] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setError(null);
            const data = await categoryService.getCategories();
            setCategories(data || []);
        } catch (err: any) {
            setError(err.message || "Couldn't load categories.");
        }
    };

    if (error) {
        return (
            <div className="container">
                <div className="categories-container">
                    <div className="error-container">
                        <h3>Couldn&apos;t load categories</h3>
                        <p>{error}</p>
                        <button onClick={fetchCategories} className="retry-btn">
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="categories-container">
                <div className="categories-header">
                    <h1>Categories</h1>
                    <p>Everything sorted into boxes by how it felt this year.</p>
                </div>

                {categories.length === 0 ? (
                    <div className="empty-state">
                        <h3>No categories yet</h3>
                        <p>Nothing sorted yet. Check back later.</p>
                    </div>
                ) : (
                    <div className="categories-grid">
                        {categories.map((category) => (
                            <Link
                                href={`/products?categoryId=${category.id}`}
                                key={category.id}
                                className="category-card"
                            >
                                <h3 className="category-name">{category.name}</h3>
                                <p className="category-description">
                                    {category.description || `Browse items in ${category.name}.`}
                                </p>
                                <span className="shop-now">View items →</span>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
