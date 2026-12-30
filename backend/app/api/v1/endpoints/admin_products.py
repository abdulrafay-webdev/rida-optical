import re
import random
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlmodel import Session, select, func
from app.core.database import engine, get_session
from app.api.deps import get_current_admin
from app.models.user import User
from app.models.product import Product, ProductVariation
from app.models.category import Category, ProductCategoryLink
from app.models.image import MediaAsset
from app.schemas.product import AdminProductCreate, AdminProductUpdate
from app.data.loader import repo

router = APIRouter()


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^\w\s-]", "", text.lower()).strip()
    return re.sub(r"[-\s]+", "-", cleaned)


def sync_db_products_to_repo(session: Session) -> None:
    try:
        Category.__table__.create(bind=engine, checkfirst=True)
        Product.__table__.create(bind=engine, checkfirst=True)
        MediaAsset.__table__.create(bind=engine, checkfirst=True)

        db_cats = session.exec(select(Category)).all()
        if db_cats:
            repo._categories.clear()
            repo._categories_by_id.clear()
            repo._categories_by_slug.clear()
            for c in db_cats:
                c_dict = {
                    "id": c.id,
                    "name": c.name,
                    "slug": c.slug,
                    "parent_id": c.parent_id,
                    "description": c.description or "",
                    "product_count": c.product_count or 0,
                    "thumbnail_id": None,
                }
                repo._categories.append(c_dict)
                repo._categories_by_id[c.id] = c_dict
                repo._categories_by_slug[c.slug.lower()] = c_dict

        db_products = session.exec(select(Product).order_by(Product.id.desc())).all()
        repo._products.clear()
        repo._products_by_id.clear()
        repo._products_by_slug.clear()

        for db_p in db_products:
            # Resolve categories via ProductCategoryLink
            links = session.exec(
                select(ProductCategoryLink).where(ProductCategoryLink.product_id == db_p.id)
            ).all()
            all_cats = [
                repo._categories_by_id[lnk.category_id]
                for lnk in links
                if lnk.category_id in repo._categories_by_id
            ]
            cat_obj = all_cats[0] if all_cats else None

            img_url = "https://ik.imagekit.io/ridaoptical/tr:w-600/default-frame.jpg"
            if db_p.primary_image_id:
                asset = session.get(MediaAsset, db_p.primary_image_id)
                if asset and asset.imagekit_url:
                    img_url = asset.imagekit_url

            primary_img_dict = {
                "id": db_p.primary_image_id or (db_p.id * 10),
                "title": f"{db_p.slug}-primary.jpg",
                "relative_path": img_url,
                "url": img_url,
                "alt_text": db_p.title,
                "file_exists_on_disk": True,
            }

            # Resolve variations
            db_vars = session.exec(
                select(ProductVariation).where(ProductVariation.product_id == db_p.id)
            ).all()
            vars_list = []
            avail_colors = []
            for v in db_vars:
                color_obj = {
                    "name": v.color_name,
                    "slug": v.color_slug,
                    "hex_code": v.color_hex or "#000000",
                }
                vars_list.append({
                    "variation_id": v.id,
                    "title": v.title,
                    "slug": v.slug,
                    "sku": v.sku,
                    "color": color_obj,
                    "size": v.size,
                    "price_pkr": v.price_pkr,
                    "regular_price_pkr": v.regular_price_pkr,
                    "sale_price_pkr": v.sale_price_pkr,
                    "stock_status": v.stock_status,
                    "image": primary_img_dict,
                })
                avail_colors.append(color_obj)

            p_dict = {
                "id": db_p.id,
                "title": db_p.title,
                "slug": db_p.slug,
                "sku": db_p.sku,
                "base_price_pkr": db_p.base_price_pkr,
                "regular_price_pkr": db_p.regular_price_pkr,
                "sale_price_pkr": db_p.sale_price_pkr,
                "stock_status": db_p.stock_status,
                "is_featured": db_p.is_featured,
                "short_description": db_p.short_description or "",
                "description": db_p.description or "",
                "primary_category": cat_obj,
                "all_categories": all_cats,
                "has_prescription_support": db_p.has_prescription_support,
                "primary_image": primary_img_dict,
                "gallery_images": [primary_img_dict],
                "variations_count": len(vars_list),
                "variations": vars_list,
                "available_colors": avail_colors,
            }
            repo._products.append(p_dict)
            repo._products_by_id[db_p.id] = p_dict
            repo._products_by_slug[db_p.slug.lower()] = p_dict
    except Exception as e:
        print(f"sync_db_products_to_repo error: {e}")


@router.get("", summary="Admin: List all products for catalog management")
async def list_admin_products(
    q: Optional[str] = Query(None, description="Search by title, SKU, or category"),
    category: Optional[str] = Query(None),
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    sync_db_products_to_repo(session)

    products = repo._products
    if q and q.strip():
        term = q.strip().lower()
        products = [
            p for p in products
            if term in p["title"].lower()
            or term in p.get("sku", "").lower()
            or (p.get("primary_category") and term in p["primary_category"].get("name", "").lower())
        ]
    if category and category.lower() != "all":
        c_term = category.lower()
        products = [
            p for p in products
            if (p.get("primary_category") and p["primary_category"].get("slug") == c_term)
            or any(c.get("slug") == c_term for c in p.get("all_categories", []))
        ]

    # Format summary for admin table
    items = []
    for p in products:
        items.append({
            "id": p["id"],
            "title": p["title"],
            "slug": p["slug"],
            "sku": p.get("sku", f"RO-{p['id']}"),
            "base_price_pkr": p["base_price_pkr"],
            "sale_price_pkr": p.get("sale_price_pkr"),
            "stock_status": p.get("stock_status", "instock"),
            "is_featured": p.get("is_featured", False),
            "primary_category": p.get("primary_category", {}).get("name", "Eyewear") if p.get("primary_category") else "General",
            "image_url": p.get("primary_image", {}).get("url") or "https://ik.imagekit.io/ridaoptical/tr:w-300/placeholder.jpg",
            "variations_count": len(p.get("variations", [])),
            "has_prescription_support": p.get("has_prescription_support", True),
        })

    return {
        "total": len(items),
        "items": items,
    }


@router.post("", status_code=status.HTTP_201_CREATED, summary="Admin: Add a new optical product")
async def create_admin_product(
    payload: AdminProductCreate,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    # 1. Determine Product ID
    try:
        max_db_id = session.exec(select(func.max(Product.id))).one() or 5000
    except Exception:
        max_db_id = 5000
    max_repo_id = max(repo._products_by_id.keys(), default=5000)
    new_product_id = max(max_db_id, max_repo_id) + 1

    # 2. Slug & SKU
    base_slug = payload.slug.strip() if payload.slug and payload.slug.strip() else slugify(payload.title)
    slug = base_slug
    # Ensure unique slug
    if repo.get_product(slug):
        slug = f"{base_slug}-{new_product_id}"

    sku = payload.sku.strip() if payload.sku and payload.sku.strip() else f"RO-{new_product_id}"

    # 3. Match or Assign Category (supports single or multiple category_ids)
    selected_categories: List[Dict[str, Any]] = []
    if payload.category_ids and len(payload.category_ids) > 0:
        for cid in payload.category_ids:
            cat_in_repo = repo._categories_by_id.get(cid)
            if cat_in_repo:
                selected_categories.append({
                    "id": cat_in_repo["id"],
                    "name": cat_in_repo["name"],
                    "slug": cat_in_repo["slug"],
                })
    if not selected_categories:
        category_id = payload.category_id
        category_name = "Eye Glasses"
        category_slug = "eye-glasses"
        if category_id:
            cat_in_repo = repo._categories_by_id.get(category_id)
            if cat_in_repo:
                category_name = cat_in_repo["name"]
                category_slug = cat_in_repo["slug"]
        elif payload.category_slug:
            cat_in_repo = repo._categories_by_slug.get(payload.category_slug.lower())
            if cat_in_repo:
                category_id = cat_in_repo["id"]
                category_name = cat_in_repo["name"]
                category_slug = cat_in_repo["slug"]
        else:
            category_id = 133
        selected_categories.append({
            "id": category_id,
            "name": category_name,
            "slug": category_slug,
        })

    primary_cat = selected_categories[0]
    category_id = primary_cat["id"]
    category_name = primary_cat["name"]
    category_slug = primary_cat["slug"]

    # 4. Handle Primary Image
    default_img_url = payload.primary_image_url or "https://ik.imagekit.io/ridaoptical/tr:w-600/default-frame.jpg"
    primary_image_dict = {
        "id": new_product_id * 10,
        "title": f"{slug}-primary.jpg",
        "relative_path": f"2026/products/{slug}.jpg",
        "url": default_img_url,
        "alt_text": payload.title,
        "file_exists_on_disk": True,
    }

    # 5. Process Variations
    variations_list = []
    available_colors = []
    if payload.variations and len(payload.variations) > 0:
        for idx, var_in in enumerate(payload.variations, 1):
            var_id = new_product_id * 10 + idx
            var_color_name = var_in.color_name.strip()
            var_color_slug = slugify(var_color_name)
            var_color_hex = var_in.color_hex or "#000000"
            var_price = var_in.price_pkr if var_in.price_pkr and var_in.price_pkr > 0 else payload.base_price_pkr
            var_sku = var_in.sku or f"{sku}-{var_color_slug.upper()}"
            var_img_url = var_in.image_url or default_img_url

            var_dict = {
                "variation_id": var_id,
                "title": f"{payload.title} - {var_color_name}",
                "slug": f"{slug}-{var_color_slug}",
                "sku": var_sku,
                "color": {
                    "term_id": var_id,
                    "name": var_color_name,
                    "slug": var_color_slug,
                    "hex_code": var_color_hex,
                },
                "size": "Standard",
                "price_pkr": var_price,
                "regular_price_pkr": var_price,
                "sale_price_pkr": payload.sale_price_pkr,
                "stock_status": payload.stock_status,
                "image": {
                    "id": var_id,
                    "title": f"{slug}-{var_color_slug}.jpg",
                    "relative_path": f"2026/products/{slug}-{var_color_slug}.jpg",
                    "url": var_img_url,
                    "alt_text": f"{payload.title} in {var_color_name}",
                    "file_exists_on_disk": True,
                },
            }
            variations_list.append(var_dict)
            available_colors.append(var_dict["color"])
    else:
        # Default single variation
        var_id = new_product_id * 10 + 1
        var_dict = {
            "variation_id": var_id,
            "title": f"{payload.title} - Classic Black",
            "slug": f"{slug}-classic-black",
            "sku": f"{sku}-BLK",
            "color": {
                "term_id": var_id,
                "name": "Classic Black",
                "slug": "classic-black",
                "hex_code": "#000000",
            },
            "size": "Standard",
            "price_pkr": payload.base_price_pkr,
            "regular_price_pkr": payload.base_price_pkr,
            "sale_price_pkr": payload.sale_price_pkr,
            "stock_status": payload.stock_status,
            "image": primary_image_dict,
        }
        variations_list.append(var_dict)
        available_colors.append(var_dict["color"])

    # 6. Build Master Product Dict
    product_dict = {
        "id": new_product_id,
        "title": payload.title.strip(),
        "slug": slug,
        "sku": sku,
        "base_price_pkr": payload.base_price_pkr,
        "regular_price_pkr": payload.regular_price_pkr or payload.base_price_pkr,
        "sale_price_pkr": payload.sale_price_pkr,
        "stock_status": payload.stock_status,
        "is_featured": payload.is_featured,
        "total_sales": 0,
        "short_description": payload.short_description or "",
        "description": payload.description or f"High quality optical frames: {payload.title}. Engineered for lightweight comfort and all-day vision clarity.",
        "primary_category": primary_cat,
        "all_categories": selected_categories,
        "has_prescription_support": payload.has_prescription_support,
        "primary_image": primary_image_dict,
        "gallery_images": [primary_image_dict],
        "variations_count": len(variations_list),
        "variations": variations_list,
        "seo": {
            "meta_title": f"{payload.title} | Rida Optical Pakistan",
            "meta_description": f"Buy {payload.title} online in Pakistan with prescription lenses and cash on delivery from Rida Optical.",
            "canonical_url": f"https://ridaoptical.com/product/{slug}/",
        },
    }

    # 7. Persist to Neon PostgreSQL Database
    try:
        MediaAsset.__table__.create(bind=engine, checkfirst=True)
        Product.__table__.create(bind=engine, checkfirst=True)

        # A. Media Asset
        existing_media = session.get(MediaAsset, primary_image_dict["id"])
        if existing_media:
            existing_media.imagekit_url = primary_image_dict["url"]
            existing_media.original_url = primary_image_dict["url"]
            db_media = existing_media
        else:
            db_media = MediaAsset(
                id=primary_image_dict["id"],
                title=primary_image_dict["title"],
                file_path=primary_image_dict["relative_path"] or primary_image_dict["url"],
                original_url=primary_image_dict["url"],
                imagekit_url=primary_image_dict["url"],
                alt_text=primary_image_dict["alt_text"],
                mime_type="image/jpeg",
            )
            session.add(db_media)
        session.flush()

        # B. Product
        db_product = Product(
            id=new_product_id,
            title=product_dict["title"],
            slug=product_dict["slug"],
            sku=product_dict["sku"],
            base_price_pkr=product_dict["base_price_pkr"],
            regular_price_pkr=product_dict["regular_price_pkr"],
            sale_price_pkr=product_dict["sale_price_pkr"],
            stock_status=product_dict["stock_status"],
            is_featured=product_dict["is_featured"],
            total_sales=0,
            short_description=product_dict["short_description"],
            description=product_dict["description"],
            has_prescription_support=product_dict["has_prescription_support"],
            primary_image_id=db_media.id,
            meta_title=product_dict["seo"]["meta_title"],
            meta_description=product_dict["seo"]["meta_description"],
            canonical_url=product_dict["seo"]["canonical_url"],
        )
        session.add(db_product)
        session.flush()

        # C. Category Link (ensure Category exists in DB first)
        if category_id and primary_cat:
            Category.__table__.create(bind=engine, checkfirst=True)
            db_cat = session.get(Category, category_id)
            if not db_cat:
                db_cat = Category(
                    id=category_id,
                    name=primary_cat.get("name", "Eyewear"),
                    slug=primary_cat.get("slug", payload.category_slug),
                )
                session.add(db_cat)
                session.flush()
            link = ProductCategoryLink(product_id=db_product.id, category_id=category_id)
            session.add(link)

        # D. Variations
        for v in variations_list:
            db_var = ProductVariation(
                id=v["variation_id"],
                product_id=db_product.id,
                title=v["title"],
                slug=v["slug"],
                sku=v["sku"],
                color_name=v["color"]["name"],
                color_slug=v["color"]["slug"],
                color_hex=v["color"].get("hex_code"),
                size=v["size"],
                price_pkr=v["price_pkr"],
                regular_price_pkr=v["regular_price_pkr"],
                sale_price_pkr=v["sale_price_pkr"],
                stock_status=v["stock_status"],
                image_id=db_media.id,
            )
            session.add(db_var)

        session.commit()
    except Exception as db_err:
        session.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to save product to Neon PostgreSQL database: {db_err}",
        )

    # 8. Register in in-memory repository & disk file
    saved_product = repo.add_product(product_dict)

    return {
        "success": True,
        "message": f"Product '{saved_product['title']}' created successfully.",
        "product": saved_product,
    }


@router.get("/{product_id}", summary="Admin: Get single product for editing")
async def get_admin_product(
    product_id: int,
    admin: User = Depends(get_current_admin),
):
    prod = repo.get_product(product_id)
    if not prod:
        raise HTTPException(status_code=404, detail=f"Product with ID {product_id} not found.")
    return prod


@router.put("/{product_id}", summary="Admin: Update an existing product")
async def update_admin_product(
    product_id: int,
    payload: AdminProductUpdate,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    existing = repo.get_product(product_id)
    if not existing:
        raise HTTPException(status_code=404, detail=f"Product with ID {product_id} not found.")

    updates: Dict[str, Any] = {}

    if payload.title is not None:
        updates["title"] = payload.title.strip()
    if payload.slug is not None:
        updates["slug"] = payload.slug.strip() or slugify(payload.title or existing["title"])
    if payload.sku is not None:
        updates["sku"] = payload.sku.strip()
    if payload.base_price_pkr is not None:
        updates["base_price_pkr"] = payload.base_price_pkr
        updates["regular_price_pkr"] = payload.regular_price_pkr or payload.base_price_pkr
    if payload.sale_price_pkr is not None:
        updates["sale_price_pkr"] = payload.sale_price_pkr
    if payload.stock_status is not None:
        updates["stock_status"] = payload.stock_status
    if payload.is_featured is not None:
        updates["is_featured"] = payload.is_featured
    if payload.has_prescription_support is not None:
        updates["has_prescription_support"] = payload.has_prescription_support
    if payload.short_description is not None:
        updates["short_description"] = payload.short_description
    if payload.description is not None:
        updates["description"] = payload.description

    # Category update
    category_id = payload.category_id
    if category_id:
        cat_in_repo = repo._categories_by_id.get(category_id)
        if cat_in_repo:
            updates["primary_category"] = {
                "id": cat_in_repo["id"],
                "name": cat_in_repo["name"],
                "slug": cat_in_repo["slug"],
            }
            updates["all_categories"] = [updates["primary_category"]]
    elif payload.category_slug:
        cat_in_repo = repo._categories_by_slug.get(payload.category_slug.lower())
        if cat_in_repo:
            updates["primary_category"] = {
                "id": cat_in_repo["id"],
                "name": cat_in_repo["name"],
                "slug": cat_in_repo["slug"],
            }
            updates["all_categories"] = [updates["primary_category"]]

    # Image update
    if payload.primary_image_url:
        updates["primary_image"] = {
            "id": existing.get("primary_image", {}).get("id", product_id * 10),
            "title": f"{updates.get('slug', existing['slug'])}-primary.jpg",
            "relative_path": f"2026/products/{updates.get('slug', existing['slug'])}.jpg",
            "url": payload.primary_image_url,
            "alt_text": updates.get("title", existing["title"]),
            "file_exists_on_disk": True,
        }

    # Variations update
    if payload.variations is not None:
        variations_list = []
        available_colors = []
        for idx, var_in in enumerate(payload.variations, 1):
            var_id = product_id * 10 + idx
            var_color_name = var_in.color_name.strip()
            var_color_slug = slugify(var_color_name)
            var_color_hex = var_in.color_hex or "#000000"
            var_price = var_in.price_pkr if var_in.price_pkr and var_in.price_pkr > 0 else updates.get("base_price_pkr", existing["base_price_pkr"])
            var_sku = var_in.sku or f"{updates.get('sku', existing['sku'])}-{var_color_slug.upper()}"
            var_img_url = var_in.image_url or (updates.get("primary_image", {}).get("url") or existing.get("primary_image", {}).get("url"))

            var_dict = {
                "variation_id": var_id,
                "title": f"{updates.get('title', existing['title'])} - {var_color_name}",
                "slug": f"{updates.get('slug', existing['slug'])}-{var_color_slug}",
                "sku": var_sku,
                "color": {
                    "term_id": var_id,
                    "name": var_color_name,
                    "slug": var_color_slug,
                    "hex_code": var_color_hex,
                },
                "size": "Standard",
                "price_pkr": var_price,
                "regular_price_pkr": var_price,
                "sale_price_pkr": updates.get("sale_price_pkr", existing.get("sale_price_pkr")),
                "stock_status": updates.get("stock_status", existing.get("stock_status", "instock")),
                "image": {
                    "id": var_id,
                    "title": f"{updates.get('slug', existing['slug'])}-{var_color_slug}.jpg",
                    "relative_path": f"2026/products/{updates.get('slug', existing['slug'])}-{var_color_slug}.jpg",
                    "url": var_img_url,
                    "alt_text": f"{updates.get('title', existing['title'])} in {var_color_name}",
                    "file_exists_on_disk": True,
                },
            }
            variations_list.append(var_dict)
            available_colors.append(var_dict["color"])
        updates["variations"] = variations_list
        updates["variations_count"] = len(variations_list)
        updates["available_colors"] = available_colors

    # Persist to Neon DB
    try:
        db_prod = session.get(Product, product_id)
        if db_prod:
            if "title" in updates:
                db_prod.title = updates["title"]
            if "slug" in updates:
                db_prod.slug = updates["slug"]
            if "sku" in updates:
                db_prod.sku = updates["sku"]
            if "base_price_pkr" in updates:
                db_prod.base_price_pkr = updates["base_price_pkr"]
            if "regular_price_pkr" in updates:
                db_prod.regular_price_pkr = updates["regular_price_pkr"]
            if "sale_price_pkr" in updates:
                db_prod.sale_price_pkr = updates["sale_price_pkr"]
            if "stock_status" in updates:
                db_prod.stock_status = updates["stock_status"]
            if "is_featured" in updates:
                db_prod.is_featured = updates["is_featured"]
            if "has_prescription_support" in updates:
                db_prod.has_prescription_support = updates["has_prescription_support"]
            if "description" in updates:
                db_prod.description = updates["description"]
            if "short_description" in updates:
                db_prod.short_description = updates["short_description"]
            session.add(db_prod)
            session.commit()
    except Exception as db_err:
        session.rollback()
        print(f"Warning: Neon DB update error: {db_err}")

    # Update in memory & json
    updated_prod = repo.update_product(product_id, updates)
    return {
        "success": True,
        "message": f"Product '{updated_prod['title']}' updated successfully.",
        "product": updated_prod,
    }


@router.delete("/{product_id}", summary="Admin: Delete a product from catalog")
async def delete_admin_product(
    product_id: int,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    # 1. Delete from PostgreSQL
    try:
        db_prod = session.get(Product, product_id)
        if db_prod:
            session.delete(db_prod)
            session.commit()
    except Exception as e:
        session.rollback()

    # 2. Delete from Loader & JSON
    deleted = repo.delete_product(product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"Product with ID {product_id} not found.")

    return {
        "success": True,
        "message": f"Product {product_id} has been permanently deleted.",
        "deleted_id": product_id,
    }


@router.post("/reset-demo", summary="Admin: Reset DB with 5 core categories and 5 demo products")
async def reset_demo_catalog(
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    from sqlalchemy import text

    try:
        ProductCategoryLink.__table__.create(bind=engine, checkfirst=True)
        ProductVariation.__table__.create(bind=engine, checkfirst=True)
        Product.__table__.create(bind=engine, checkfirst=True)
        Category.__table__.create(bind=engine, checkfirst=True)
        MediaAsset.__table__.create(bind=engine, checkfirst=True)

        session.exec(text("TRUNCATE TABLE order_items, product_category_links, product_variations, products, categories RESTART IDENTITY CASCADE"))
        session.commit()
    except Exception as e:
        session.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to clear DB: {e}")

    try:
        repo._products.clear()
        repo._products_by_id.clear()
        repo._products_by_slug.clear()
        repo._categories.clear()
        repo._categories_by_id.clear()
        repo._categories_by_slug.clear()

        demo_categories = [
            {"id": 1, "name": "Men", "slug": "men", "description": "Classic & designer optical frames for men"},
            {"id": 2, "name": "Women", "slug": "women", "description": "Elegant & trending optical frames for women"},
            {"id": 3, "name": "Kids", "slug": "kids", "description": "Durable & lightweight eyewear for kids"},
            {"id": 4, "name": "Sunglasses", "slug": "sunglasses", "description": "UV400 & polarized fashion sunglasses"},
            {"id": 5, "name": "Transition Glasses", "slug": "transition-glasses", "description": "Photochromic lenses that darken in sunlight"},
        ]

        for c in demo_categories:
            db_cat = Category(
                id=c["id"],
                name=c["name"],
                slug=c["slug"],
                description=c["description"],
                product_count=1,
                is_active=True,
            )
            session.add(db_cat)
            repo.add_category({
                "id": c["id"],
                "name": c["name"],
                "slug": c["slug"],
                "parent_id": None,
                "description": c["description"],
                "product_count": 1,
                "thumbnail_id": None,
            })
        session.flush()

        demo_products = [
            {
                "id": 6001,
                "title": "Maybach Rimless Executive Frame",
                "slug": "maybach-rimless-executive",
                "sku": "RO-6001",
                "price": 2499.0,
                "sale_price": 2199.0,
                "cat_id": 1,
                "image": "https://ik.imagekit.io/ridaoptical/2026/06/1000185251.jpg",
                "desc": "Lightweight rimless titanium-alloy frame crafted for men with prescription lens support.",
            },
            {
                "id": 6002,
                "title": "Cat-Eye Chic Optical Frame",
                "slug": "cat-eye-chic-optical",
                "sku": "RO-6002",
                "price": 1999.0,
                "sale_price": 1699.0,
                "cat_id": 2,
                "image": "https://ik.imagekit.io/ridaoptical/2026/08/1000490889-1-scaled.jpg",
                "desc": "Elegant women's cat-eye frame with comfortable nose pads and blue-cut compatibility.",
            },
            {
                "id": 6003,
                "title": "FlexiKids Bendable Optical Frame",
                "slug": "flexikids-bendable-frame",
                "sku": "RO-6003",
                "price": 1499.0,
                "sale_price": 1299.0,
                "cat_id": 3,
                "image": "https://ik.imagekit.io/ridaoptical/2025/09/1000098097-scaled.jpg",
                "desc": "Super flexible TR90 kids optical frame engineered for everyday school and play durability.",
            },
            {
                "id": 6004,
                "title": "Classic Aviator Polarized Sunglasses",
                "slug": "classic-aviator-polarized-sunglasses",
                "sku": "RO-6004",
                "price": 2299.0,
                "sale_price": 1899.0,
                "cat_id": 4,
                "image": "https://ik.imagekit.io/ridaoptical/2026/06/1000200087-1.jpg",
                "desc": "UV400 polarized metal sunglasses with anti-glare tint for driving and outdoor wear.",
            },
            {
                "id": 6005,
                "title": "Smart Photochromic Transition Frame",
                "slug": "smart-photochromic-transition-frame",
                "sku": "RO-6005",
                "price": 2999.0,
                "sale_price": 2599.0,
                "cat_id": 5,
                "image": "https://ik.imagekit.io/ridaoptical/2025/08/1000484452-scaled.jpg",
                "desc": "Adaptive transition lenses that stay crystal clear indoors and darken rapidly in sunlight.",
            },
        ]

        for dp in demo_products:
            media_id = dp["id"] * 10
            db_media = session.get(MediaAsset, media_id)
            if not db_media:
                db_media = MediaAsset(
                    id=media_id,
                    title=f"{dp['slug']}.jpg",
                    file_path=dp["image"],
                    original_url=dp["image"],
                    imagekit_url=dp["image"],
                    alt_text=dp["title"],
                    mime_type="image/jpeg",
                )
                session.add(db_media)
            else:
                db_media.imagekit_url = dp["image"]
                db_media.original_url = dp["image"]
                db_media.file_path = dp["image"]
            session.flush()

            db_prod = Product(
                id=dp["id"],
                title=dp["title"],
                slug=dp["slug"],
                sku=dp["sku"],
                base_price_pkr=dp["price"],
                regular_price_pkr=dp["price"],
                sale_price_pkr=dp["sale_price"],
                stock_status="instock",
                is_featured=True,
                total_sales=0,
                short_description=dp["desc"],
                description=dp["desc"],
                has_prescription_support=True,
                primary_image_id=media_id,
                meta_title=f"{dp['title']} | Rida Optical Pakistan",
                meta_description=dp["desc"],
            )
            session.add(db_prod)
            session.flush()

            session.add(ProductCategoryLink(product_id=dp["id"], category_id=dp["cat_id"]))

            var_id = dp["id"] * 100 + 1
            session.add(ProductVariation(
                id=var_id,
                product_id=dp["id"],
                title=f"{dp['title']} - Classic Black",
                slug=f"{dp['slug']}-classic-black",
                sku=f"{dp['sku']}-BLK",
                color_name="Classic Black",
                color_slug="classic-black",
                color_hex="#111111",
                size="Standard",
                price_pkr=dp["price"],
                regular_price_pkr=dp["price"],
                sale_price_pkr=dp["sale_price"],
                stock_status="instock",
                image_id=media_id,
            ))

        session.commit()
        session.exec(text("SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT COALESCE(MAX(id), 1) FROM categories))"))
        session.exec(text("SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT COALESCE(MAX(id), 1) FROM products))"))
        session.commit()
        sync_db_products_to_repo(session)
    except Exception as e:
        session.rollback()
        raise HTTPException(status_code=500, detail=f"Seed failed: {e}")

    return {
        "success": True,
        "categories_count": len(demo_categories),
        "products_count": len(demo_products),
    }
