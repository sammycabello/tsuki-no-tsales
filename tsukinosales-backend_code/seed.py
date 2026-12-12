r"""
Seed script for Tsuki No Tsales (TnT) — Year-End Garage Sale.
Populates users, categories, emotional garage-sale objects, a sample cart,
orders, payments, and reviews in natural English.

Usage:
    .\.venv\Scripts\python.exe seed.py
"""

import asyncio
from decimal import Decimal
import os
from pathlib import Path

from pwdlib import PasswordHash
from sqlmodel import delete, select

from app.core.config import settings
from app.db.session import async_session
from app.models.cart import Cart, CartItem
from app.models.category import Category
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.payment import Payment, PaymentStatus
from app.models.product import Product
from app.models.review import Review
from app.models.user import User, UserRole
from app.services.upload import build_public_object_url, get_s3_client

password_hasher = PasswordHash.recommended()


def sync_product_image_to_cloud(local_rel_path: str) -> str:
    """Upload local product image to Neon Object Storage `visuals` bucket if configured."""
    if not (settings.AWS_ENDPOINT_URL_S3 and settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY):
        return local_rel_path

    local_path = Path(local_rel_path.lstrip("/"))
    if not local_path.exists():
        return local_rel_path

    object_key = f"products/{local_path.name}"
    s3 = get_s3_client()
    with local_path.open("rb") as f:
        s3.put_object(
            Bucket=settings.AWS_BUCKET_NAME or "visuals",
            Key=object_key,
            Body=f.read(),
            ContentType="image/jpeg",
            CacheControl="public, max-age=31536000, immutable",
        )
    return build_public_object_url(object_key)


TNT_CATEGORIES = [
    (
        "Old Stuff",
        "Broken things from years I keep romanticizing.",
    ),
    (
        "Dead Weight",
        "Insecurities, stuck brakes, and masks I don't need anymore.",
    ),
    (
        "3 AM Brain",
        "Loops, insomnia, and tapes you can't untangle.",
    ),
    (
        "Year-End Clearout",
        "Everything from this rough year that needs to leave the house.",
    ),
]


TNT_PRODUCTS = [
    {
        "name": "Broken Handheld Console (1999)",
        "description": (
            "Found this in the back of a drawer. The screen just flickers with static now "
            "and the stickers are peeling off. Basically nostalgia for a time that felt way "
            "easier than this year. Doesn't turn on, won't take you back."
        ),
        "price": Decimal("1.99"),
        "stock_quantity": 2,
        "image_url": "/uploads/products/broken-console.jpg",
        "category": "Old Stuff",
    },
    {
        "name": "Flat Car Tire",
        "description": (
            "Full of tiny holes and old patches that stopped holding air months ago. "
            "It's insecurity, just in rubber form. Great if you want the constant feeling "
            "that you're about to break down halfway there."
        ),
        "price": Decimal("0.50"),
        "stock_quantity": 3,
        "image_url": "/uploads/products/flat-tire.jpg",
        "category": "Dead Weight",
    },
    {
        "name": "Creepy Venetian Mask",
        "description": (
            "Hairline crack near the eye and way too unsettling to keep on my shelf. "
            "This is imposter syndrome. Put it on before a meeting and hope nobody looks "
            "closely enough to notice you're winging it."
        ),
        "price": Decimal("4.04"),
        "stock_quantity": 2,
        "image_url": "/uploads/products/venetian-mask.jpg",
        "category": "Dead Weight",
    },
    {
        "name": "Retro Bike With Jammed Brakes",
        "description": (
            "Mint green 90s frame, looks fine from across the street, completely useless "
            "if you try to ride it. The brake pads rusted shut onto the rim. Fear of growing up: "
            "you pedal as hard as you can and go nowhere."
        ),
        "price": Decimal("2.50"),
        "stock_quantity": 2,
        "image_url": "/uploads/products/locked-bicycle.jpg",
        "category": "Dead Weight",
    },
    {
        "name": "Wall Clock Stuck at 3:17",
        "description": (
            "Dusty glass, yellowed plastic, hands haven't moved since 3:17. Grief and absence. "
            "Sometimes a year splits into before and after and the clock just stops keeping normal time."
        ),
        "price": Decimal("3.17"),
        "stock_quantity": 2,
        "image_url": "/uploads/products/stopped-clock.jpg",
        "category": "Year-End Clearout",
    },
    {
        "name": "Tangled 90s Cassette Tape",
        "description": (
            "Pulled all the magnetic tape out and knotted it beyond repair. Overthinking and insomnia, "
            "mostly old conversations replaying at 4 in the morning. Comes as-is, no pencil included."
        ),
        "price": Decimal("0.99"),
        "stock_quantity": 4,
        "image_url": "/uploads/products/tangled-cassette.jpg",
        "category": "3 AM Brain",
    },
    {
        "name": "Beige 90s Keyboard Missing Enter",
        "description": (
            "Yellowed mechanical keyboard from an old family PC. Every key still clicks except the Enter key, "
            "which snapped off years ago. Basically a hundred half-finished drafts that never got sent."
        ),
        "price": Decimal("2.20"),
        "stock_quantity": 2,
        "image_url": "/uploads/products/missing-enter-keyboard.jpg",
        "category": "Dead Weight",
    },
    {
        "name": "School Backpack Full of Rocks",
        "description": (
            "Faded navy backpack zipped halfway open so you can see the heavy gray stones inside. "
            "What it felt like trying to hold everything together for everyone else this year."
        ),
        "price": Decimal("3.50"),
        "stock_quantity": 2,
        "image_url": "/uploads/products/rock-backpack.jpg",
        "category": "Year-End Clearout",
    },
    {
        "name": "Cracked Pocket Mirror",
        "description": (
            "Cheap silver compact mirror with a spiderweb crack right down the middle. "
            "No matter how you angle it, you never quite look right in it. Needs a new home."
        ),
        "price": Decimal("1.25"),
        "stock_quantity": 3,
        "image_url": "/uploads/products/cracked-mirror.jpg",
        "category": "Dead Weight",
    },
    {
        "name": "Stack of Unlabeled Burned CD-Rs",
        "description": (
            "Spindle of scratched 2000s CD-Rs with smudged Sharpie handwriting nobody can read anymore. "
            "Half of them skip, half won't mount. Unfinished playlists and plans that never happened."
        ),
        "price": Decimal("1.75"),
        "stock_quantity": 3,
        "image_url": "/uploads/products/burned-cds.jpg",
        "category": "Old Stuff",
    },
    {
        "name": "Dead Disposable Camera (27 Left)",
        "description": (
            "Green plastic disposable camera with a dead flash battery and the counter still stuck on 27. "
            "Waiting for the right moment until the whole year quietly passed."
        ),
        "price": Decimal("2.80"),
        "stock_quantity": 2,
        "image_url": "/uploads/products/dead-camera.jpg",
        "category": "Old Stuff",
    },
    {
        "name": "Tangled Earbuds From 2006",
        "description": (
            "White wired earbuds tied into a knot that defies physics, and only the left side works "
            "if you bend the jack just right. Tuning out the world at 2 AM."
        ),
        "price": Decimal("0.75"),
        "stock_quantity": 4,
        "image_url": "/uploads/products/tangled-earbuds.jpg",
        "category": "3 AM Brain",
    },
]


async def seed() -> None:
    if os.getenv("ENVIRONMENT", "").lower() == "production":
        raise RuntimeError("Refusing to run destructive seed.py in production.")

    async with async_session() as db:
        await db.exec(delete(Review))
        await db.exec(delete(Payment))
        await db.exec(delete(OrderItem))
        await db.exec(delete(Order))
        await db.exec(delete(CartItem))
        await db.exec(delete(Cart))
        await db.exec(delete(Product))
        await db.exec(delete(Category))
        await db.flush()

        # 1. Users
        seed_users = [
            {
                "email": "admin@tsukinotsales.com",
                "password": "Admin123!",
                "name": "Tsuki",
                "role": UserRole.ADMIN,
                "address": "Moon Garage, Ground Floor",
            },
            {
                "email": "delivery@tsukinotsales.com",
                "password": "Delivery123!",
                "name": "Kaito Delivery",
                "role": UserRole.DELIVERY,
                "address": "12 Star Ave, Madrid",
            },
            {
                "email": "yuki@tsukinotsales.com",
                "password": "Customer123!",
                "name": "Yuki Tanaka",
                "role": UserRole.CUSTOMER,
                "address": "42 Sun St, Apt 3B, Barcelona",
            },
            {
                "email": "ren@tsukinotsales.com",
                "password": "Customer123!",
                "name": "Ren Sato",
                "role": UserRole.CUSTOMER,
                "address": "8 Main Plaza, Valencia",
            },
        ]

        users_by_email: dict[str, User] = {}
        for u in seed_users:
            existing = (await db.exec(select(User).where(User.email == u["email"]))).first()
            if existing:
                existing.name = u["name"]
                existing.address = u["address"]
                db.add(existing)
                users_by_email[u["email"]] = existing
            else:
                new_user = User(
                    email=u["email"],
                    hashed_password=password_hasher.hash(u["password"]),
                    name=u["name"],
                    role=u["role"],
                    address=u["address"],
                    active=True,
                )
                db.add(new_user)
                await db.flush()
                users_by_email[u["email"]] = new_user

        # 2. Categories
        categories_by_name: dict[str, Category] = {}
        for name, desc in TNT_CATEGORIES:
            cat = Category(name=name, description=desc)
            db.add(cat)
            await db.flush()
            categories_by_name[name] = cat

        # 3. Products (uploading each image to Neon Object Storage `visuals` bucket)
        products_by_name: dict[str, Product] = {}
        for p in TNT_PRODUCTS:
            resolved_image_url = sync_product_image_to_cloud(p["image_url"])
            prod = Product(
                name=p["name"],
                description=p["description"],
                price=p["price"],
                stock_quantity=p["stock_quantity"],
                image_url=resolved_image_url,
                category_id=categories_by_name[p["category"]].id,
            )
            db.add(prod)
            await db.flush()
            products_by_name[p["name"]] = prod

        # 4. Sample Cart for yuki@tsukinotsales.com
        yuki = users_by_email["yuki@tsukinotsales.com"]
        ren = users_by_email["ren@tsukinotsales.com"]

        cart = Cart(user_id=yuki.id)
        db.add(cart)
        await db.flush()
        db.add(
            CartItem(
                cart_id=cart.id,
                product_id=products_by_name["Broken Handheld Console (1999)"].id,
                quantity=1,
            )
        )
        db.add(
            CartItem(
                cart_id=cart.id,
                product_id=products_by_name["Tangled 90s Cassette Tape"].id,
                quantity=1,
            )
        )

        # 5. Sample Orders + Payments
        console = products_by_name["Broken Handheld Console (1999)"]
        mask = products_by_name["Creepy Venetian Mask"]
        bike = products_by_name["Retro Bike With Jammed Brakes"]

        order1_total = console.price + mask.price
        order1 = Order(
            user_id=yuki.id,
            total_price=order1_total,
            status=OrderStatus.DELIVERED,
            shipping_address=yuki.address or "42 Sun St, Barcelona",
            items=[
                OrderItem(product_id=console.id, quantity=1, unit_price=console.price, is_reviewed=True),
                OrderItem(product_id=mask.id, quantity=1, unit_price=mask.price, is_reviewed=True),
            ],
        )
        db.add(order1)
        await db.flush()
        db.add(
            Payment(
                amount=order1_total,
                currency="usd",
                status=PaymentStatus.COMPLETED,
                provider_transaction_id="tnt_garage_tx_0001",
                payment_method="card",
                order_id=order1.id,
            )
        )

        order2 = Order(
            user_id=ren.id,
            total_price=bike.price,
            status=OrderStatus.PROCESSING,
            shipping_address=ren.address or "8 Main Plaza, Valencia",
            items=[
                OrderItem(product_id=bike.id, quantity=1, unit_price=bike.price, is_reviewed=False),
            ],
        )
        db.add(order2)
        await db.flush()
        db.add(
            Payment(
                amount=bike.price,
                currency="usd",
                status=PaymentStatus.COMPLETED,
                provider_transaction_id="tnt_garage_tx_0002",
                payment_method="card",
                order_id=order2.id,
            )
        )

        # 6. Sample Reviews
        reviews = [
            Review(
                rating=5,
                comment="Taking this off your hands before January. Hope next year treats you way better.",
                username=yuki.name,
                product_id=console.id,
                user_id=yuki.id,
            ),
            Review(
                rating=5,
                comment="Can confirm the mask is genuinely creepy. Keeping it in a closet so you don't have to.",
                username=yuki.name,
                product_id=mask.id,
                user_id=yuki.id,
            ),
            Review(
                rating=5,
                comment="Bought the bike so you can stop staring at those rusted brakes. Go ride something that actually moves.",
                username=ren.name,
                product_id=bike.id,
                user_id=ren.id,
            ),
        ]
        for rev in reviews:
            db.add(rev)

        await db.commit()
        print("Tsuki No Tsales (TnT) English catalog seeded successfully!")


if __name__ == "__main__":
    asyncio.run(seed())
