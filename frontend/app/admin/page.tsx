"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  getAdminStats,
  getAdminOrders,
  getAdminOrderDetail,
  updateOrderStatus,
  getAdminProducts,
  getAdminProduct,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  getCategories,
  createCategory,
  deleteCategory,
  getReviews,
  createAdminReview,
  deleteAdminReview,
  ApiAdminStats,
  ApiAdminOrderSummary,
  ApiAdminOrderDetail,
  ApiAdminProductListItem,
  ApiAdminProductCreatePayload,
  ApiCategoryItem,
  ApiReviewItem,
} from "@/lib/api";
import { formatPricePKR } from "@/lib/utils";
import { getOptimizedImageUrl } from "@/lib/imagekit";
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  LogOut,
  ExternalLink,
  MessageCircle,
  Eye,
  Edit2,
  Edit3,
  X,
  AlertCircle,
  Plus,
  Glasses,
  Tag,
  Trash2,
  Sparkles,
  Layers,
  FolderTree,
  Star,
  LayoutDashboard,
  Menu,
  BookOpen,
} from "lucide-react";
import HomepageSettingsEditor from "@/components/admin/HomepageSettingsEditor";
import BlogManager from "@/components/admin/BlogManager";
import ImageUploadButton from "@/components/admin/ImageUploadButton";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<any>(null);

  // Active Tab: "orders" | "products" | "categories" | "reviews" | "homepage" | "blogs"
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "categories" | "reviews" | "homepage" | "blogs">("orders");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Orders State
  const [stats, setStats] = useState<ApiAdminStats | null>(null);
  const [orders, setOrders] = useState<ApiAdminOrderSummary[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Products State
  const [products, setProducts] = useState<ApiAdminProductListItem[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");

  // Categories State
  const [categories, setCategories] = useState<ApiCategoryItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [categoryMessage, setCategoryMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [categoryForm, setCategoryForm] = useState<{
    name: string;
    slug: string;
    parent_id: number | null;
    description: string;
  }>({
    name: "",
    slug: "",
    parent_id: null,
    description: "",
  });

  // Reviews State
  const [reviews, setReviews] = useState<ApiReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewSearchQuery, setReviewSearchQuery] = useState("");
  const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
  const [creatingReview, setCreatingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [reviewForm, setReviewForm] = useState<{
    customer_name: string;
    city: string;
    rating: number;
    image_url: string;
    comment: string;
    product_name: string;
  }>({
    customer_name: "",
    city: "Karachi",
    rating: 5,
    image_url: "https://ik.imagekit.io/ridaoptical/2026/07/Screenshot_20260723-110035.png",
    comment: "",
    product_name: "Maybach Premium Rimless Frame",
  });

  // Modal: Order Detail
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<ApiAdminOrderDetail | null>(null);

  // Modal: Update Status
  const [statusModalOrder, setStatusModalOrder] = useState<ApiAdminOrderSummary | null>(null);
  const [newStatus, setNewStatus] = useState("processing");
  const [courierName, setCourierName] = useState("TCS Express");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Modal: Add Product
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [productForm, setProductForm] = useState<{
    title: string;
    category_slug: string;
    category_ids: number[];
    base_price_pkr: number;
    sale_price_pkr?: number;
    sku?: string;
    stock_status: string;
    is_featured: boolean;
    has_prescription_support: boolean;
    primary_image_url: string;
    description: string;
    short_description: string;
    variations: Array<{ color_name: string; color_hex: string; price_pkr?: number }>;
  }>({
    title: "",
    category_slug: "eye-glasses",
    category_ids: [],
    base_price_pkr: 2500,
    sale_price_pkr: undefined,
    sku: "",
    stock_status: "instock",
    is_featured: false,
    has_prescription_support: true,
    primary_image_url: "https://ik.imagekit.io/ridaoptical/tr:w-600/default-frame.jpg",
    description: "",
    short_description: "",
    variations: [
      { color_name: "Classic Black", color_hex: "#000000", price_pkr: 2500 },
      { color_name: "Gold & Tortoise", color_hex: "#D4AF37", price_pkr: 2500 },
    ],
  });
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [productMessage, setProductMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // Modal: Edit Product
  const [isEditProductOpen, setIsEditProductOpen] = useState(false);
  const [editProductId, setEditProductId] = useState<number | null>(null);
  const [updatingProduct, setUpdatingProduct] = useState(false);
  const [editProductMessage, setEditProductMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [editProductForm, setEditProductForm] = useState<{
    title: string;
    category_slug: string;
    category_ids: number[];
    base_price_pkr: number;
    sale_price_pkr?: number;
    sku?: string;
    stock_status: string;
    is_featured: boolean;
    has_prescription_support: boolean;
    primary_image_url: string;
    description: string;
    short_description: string;
    variations: Array<{ color_name: string; color_hex: string; price_pkr?: number }>;
  }>({
    title: "",
    category_slug: "eye-glasses",
    category_ids: [],
    base_price_pkr: 2500,
    sale_price_pkr: undefined,
    sku: "",
    stock_status: "instock",
    is_featured: false,
    has_prescription_support: true,
    primary_image_url: "",
    description: "",
    short_description: "",
    variations: [],
  });

  // Authentication check
  useEffect(() => {
    const savedToken = localStorage.getItem("rida_admin_token");
    if (!savedToken) {
      router.push("/admin/login");
      return;
    }
    setToken(savedToken);
    const user = localStorage.getItem("rida_admin_user");
    if (user) {
      try {
        setAdminUser(JSON.parse(user));
      } catch {}
    }
  }, [router]);

  // Load Orders & Stats
  const loadOrdersData = async (activeToken: string) => {
    setLoadingOrders(true);
    try {
      const [statsData, ordersData] = await Promise.all([
        getAdminStats(activeToken).catch(() => null),
        getAdminOrders(activeToken, {
          status: statusFilter !== "all" ? statusFilter : undefined,
          q: searchQuery.trim() || undefined,
        }),
      ]);

      if (statsData) setStats(statsData);
      setOrders(ordersData.items || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Load Products
  const loadProductsData = async (activeToken: string) => {
    setLoadingProducts(true);
    try {
      const data = await getAdminProducts(activeToken, {
        q: productSearchQuery.trim() || undefined,
        category: productCategoryFilter !== "all" ? productCategoryFilter : undefined,
      });
      setProducts(data.items || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Load Categories
  const loadCategoriesData = async () => {
    setLoadingCategories(true);
    try {
      const data = await getCategories();
      setCategories(data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingCategories(false);
    }
  };

  // Load Reviews
  const loadReviewsData = async () => {
    setLoadingReviews(true);
    try {
      const data = await getReviews();
      setReviews(data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadCategoriesData();
      if (activeTab === "orders") {
        loadOrdersData(token);
      } else if (activeTab === "products") {
        loadProductsData(token);
      } else if (activeTab === "categories") {
        loadCategoriesData();
      } else if (activeTab === "reviews") {
        loadReviewsData();
      }
    }
  }, [token, activeTab, statusFilter, productCategoryFilter]);

  const handleCreateReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!reviewForm.customer_name.trim()) {
      alert("Customer name is required.");
      return;
    }
    if (!reviewForm.image_url.trim()) {
      alert("Review screenshot image URL is required.");
      return;
    }

    setCreatingReview(true);
    setReviewMessage(null);

    try {
      await createAdminReview(token, {
        customer_name: reviewForm.customer_name.trim(),
        city: reviewForm.city.trim() || undefined,
        rating: Number(reviewForm.rating) || 5,
        image_url: reviewForm.image_url.trim(),
        comment: reviewForm.comment.trim() || undefined,
        product_name: reviewForm.product_name.trim() || undefined,
      });

      setReviewMessage({ text: "Review added successfully!", isError: false });
      await loadReviewsData();
      setTimeout(() => {
        setIsAddReviewOpen(false);
        setReviewMessage(null);
        setReviewForm({
          customer_name: "",
          city: "Karachi",
          rating: 5,
          image_url: "https://ik.imagekit.io/ridaoptical/2026/07/Screenshot_20260723-110035.png",
          comment: "",
          product_name: "Maybach Premium Rimless Frame",
        });
      }, 1200);
    } catch (err: any) {
      setReviewMessage({ text: err.message || "Failed to add review", isError: true });
    } finally {
      setCreatingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: number, customerName: string) => {
    if (!token) return;
    const confirmDelete = window.confirm(
      `Are you sure you want to delete the review by "${customerName}"?`
    );
    if (!confirmDelete) return;

    try {
      await deleteAdminReview(token, reviewId);
      await loadReviewsData();
    } catch (err: any) {
      alert("Failed to delete review: " + err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("rida_admin_token");
    localStorage.removeItem("rida_admin_user");
    router.push("/admin/login");
  };

  // Order Detail
  const handleViewDetail = async (orderId: string | number) => {
    if (!token) return;
    try {
      const detail = await getAdminOrderDetail(token, orderId);
      setSelectedOrderDetail(detail);
    } catch (err: any) {
      alert("Failed to load order details: " + err.message);
    }
  };

  // Order Status Update
  const handleOpenStatusModal = (order: ApiAdminOrderSummary) => {
    setStatusModalOrder(order);
    setNewStatus(order.status || "processing");
    setCourierName(order.courier_name || "TCS Express");
    setTrackingNumber(order.tracking_number || "");
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !statusModalOrder) return;
    setUpdatingStatus(true);
    try {
      await updateOrderStatus(token, statusModalOrder.order_number, {
        status: newStatus,
        courier_name: courierName,
        tracking_number: trackingNumber,
      });
      setStatusModalOrder(null);
      await loadOrdersData(token);
    } catch (err: any) {
      alert("Failed to update status: " + err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Product Addition
  const handleAddVariation = () => {
    setProductForm({
      ...productForm,
      variations: [
        ...productForm.variations,
        { color_name: "Silver Metallic", color_hex: "#C0C0C0", price_pkr: productForm.base_price_pkr },
      ],
    });
  };

  const handleRemoveVariation = (idx: number) => {
    setProductForm({
      ...productForm,
      variations: productForm.variations.filter((_, i) => i !== idx),
    });
  };

  const handleVariationChange = (idx: number, field: string, value: any) => {
    const updated = [...productForm.variations];
    updated[idx] = { ...updated[idx], [field]: value };
    setProductForm({ ...productForm, variations: updated });
  };

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!productForm.title.trim()) {
      alert("Product title is required.");
      return;
    }

    setCreatingProduct(true);
    setProductMessage(null);

    const payload: ApiAdminProductCreatePayload = {
      title: productForm.title.trim(),
      category_slug: productForm.category_slug,
      category_ids: productForm.category_ids.length > 0 ? productForm.category_ids : undefined,
      base_price_pkr: Number(productForm.base_price_pkr),
      sale_price_pkr: productForm.sale_price_pkr ? Number(productForm.sale_price_pkr) : undefined,
      sku: productForm.sku?.trim() || undefined,
      stock_status: productForm.stock_status,
      is_featured: productForm.is_featured,
      has_prescription_support: productForm.has_prescription_support,
      primary_image_url: productForm.primary_image_url.trim(),
      description: productForm.description.trim(),
      short_description: productForm.short_description.trim(),
      variations: productForm.variations.map((v) => ({
        color_name: v.color_name,
        color_hex: v.color_hex,
        price_pkr: v.price_pkr ? Number(v.price_pkr) : Number(productForm.base_price_pkr),
      })),
    };

    try {
      const res = await createAdminProduct(token, payload);
      setProductMessage({ text: res.message || "Product created successfully!", isError: false });
      setTimeout(() => {
        setIsAddProductOpen(false);
        setProductMessage(null);
        // Reset form
        setProductForm({
          title: "",
          category_slug: "eye-glasses",
          category_ids: [],
          base_price_pkr: 2500,
          sale_price_pkr: undefined,
          sku: "",
          stock_status: "instock",
          is_featured: false,
          has_prescription_support: true,
          primary_image_url: "https://ik.imagekit.io/ridaoptical/tr:w-600/default-frame.jpg",
          description: "",
          short_description: "",
          variations: [
            { color_name: "Classic Black", color_hex: "#000000", price_pkr: 2500 },
          ],
        });
        loadProductsData(token);
      }, 1200);
    } catch (err: any) {
      setProductMessage({ text: err.message || "Failed to create product.", isError: true });
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: number, title: string) => {
    if (!token) return;
    if (!confirm(`Are you sure you want to permanently delete '${title}'?`)) return;

    try {
      await deleteAdminProduct(token, productId);
      loadProductsData(token);
    } catch (err: any) {
      alert("Failed to delete product: " + err.message);
    }
  };

  const handleOpenEditProduct = async (productId: number) => {
    if (!token) return;
    setEditProductId(productId);
    try {
      const prod = await getAdminProduct(token, productId);
      setEditProductForm({
        title: prod.title || "",
        category_slug: prod.primary_category?.slug || "eye-glasses",
        category_ids: [],
        base_price_pkr: prod.base_price_pkr || 2500,
        sale_price_pkr: prod.sale_price_pkr || undefined,
        sku: prod.sku || "",
        stock_status: prod.stock_status || "instock",
        is_featured: prod.is_featured || false,
        has_prescription_support: prod.has_prescription_support ?? true,
        primary_image_url: prod.primary_image?.url || "",
        description: prod.description || "",
        short_description: prod.short_description || "",
        variations:
          prod.variations && prod.variations.length > 0
            ? prod.variations.map((v: any) => ({
                color_name: v.color?.name || "Standard",
                color_hex: v.color?.hex_code || "#000000",
                price_pkr: v.price_pkr || prod.base_price_pkr,
              }))
            : [{ color_name: "Classic Black", color_hex: "#000000", price_pkr: prod.base_price_pkr }],
      });
      setIsEditProductOpen(true);
    } catch (err: any) {
      alert("Failed to load product details: " + err.message);
    }
  };

  const handleUpdateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editProductId) return;
    if (!editProductForm.title.trim()) {
      alert("Product title is required.");
      return;
    }
    setUpdatingProduct(true);
    setEditProductMessage(null);

    const payload: Partial<ApiAdminProductCreatePayload> = {
      title: editProductForm.title.trim(),
      category_slug: editProductForm.category_slug,
      base_price_pkr: Number(editProductForm.base_price_pkr),
      sale_price_pkr: editProductForm.sale_price_pkr ? Number(editProductForm.sale_price_pkr) : undefined,
      sku: editProductForm.sku?.trim() || undefined,
      stock_status: editProductForm.stock_status,
      is_featured: editProductForm.is_featured,
      has_prescription_support: editProductForm.has_prescription_support,
      primary_image_url: editProductForm.primary_image_url.trim(),
      description: editProductForm.description.trim(),
      short_description: editProductForm.short_description.trim(),
      variations: editProductForm.variations.map((v) => ({
        color_name: v.color_name,
        color_hex: v.color_hex,
        price_pkr: v.price_pkr ? Number(v.price_pkr) : Number(editProductForm.base_price_pkr),
      })),
    };

    try {
      const res = await updateAdminProduct(token, editProductId, payload);
      setEditProductMessage({ text: res.message || "Product updated successfully!", isError: false });
      setTimeout(() => {
        setIsEditProductOpen(false);
        setEditProductMessage(null);
        loadProductsData(token);
      }, 1200);
    } catch (err: any) {
      setEditProductMessage({ text: err.message || "Failed to update product.", isError: true });
    } finally {
      setUpdatingProduct(false);
    }
  };

  const handleCreateCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!categoryForm.name.trim()) {
      alert("Category name is required.");
      return;
    }
    setCreatingCategory(true);
    setCategoryMessage(null);

    try {
      await createCategory(token, {
        name: categoryForm.name.trim(),
        slug: categoryForm.slug?.trim() || undefined,
        description: categoryForm.description?.trim() || undefined,
        parent_id: categoryForm.parent_id || null,
      });
      setCategoryMessage({ text: "Category created successfully!", isError: false });
      setTimeout(() => {
        setIsAddCategoryOpen(false);
        setCategoryMessage(null);
        setCategoryForm({ name: "", slug: "", parent_id: null, description: "" });
        loadCategoriesData();
      }, 1000);
    } catch (err: any) {
      setCategoryMessage({ text: err.message || "Failed to create category.", isError: true });
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleDeleteCategory = async (categoryId: number, name: string) => {
    if (!token) return;
    if (!confirm(`Are you sure you want to delete category '${name}'?`)) return;
    try {
      await deleteCategory(token, categoryId);
      loadCategoriesData();
    } catch (err: any) {
      alert("Failed to delete category: " + err.message);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "processing":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "dispatched":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "completed":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "cancelled":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-xs text-gray-500 font-bold animate-pulse">
          Verifying security credentials...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Navbar */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Toggle */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin menu"
              className="md:hidden p-2 rounded-lg bg-slate-800 hover:bg-brand-primary text-white transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="bg-white rounded-xl px-2 py-1 flex items-center justify-center">
                <Image
                  src="/images/rida-optical-logo.jpg"
                  alt="Rida Optical"
                  width={72}
                  height={40}
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-wide uppercase">
                  Rida Optical
                </h1>
                <span className="text-[10px] text-slate-400 block -mt-0.5">
                  Admin Control Center
                </span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="hidden md:flex items-center gap-2 ml-6 bg-slate-800/80 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab("orders")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "orders"
                    ? "bg-brand-primary text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>Orders Management</span>
                <span className="ml-1 px-1.5 py-0.2 bg-slate-900/60 rounded text-[10px]">
                  {stats?.total_orders ?? orders.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("products")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "products"
                    ? "bg-brand-primary text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Glasses className="w-3.5 h-3.5" />
                <span>Products Catalog</span>
                <span className="ml-1 px-1.5 py-0.2 bg-slate-900/60 rounded text-[10px]">
                  {products.length || 17}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("categories")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "categories"
                    ? "bg-brand-primary text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Categories</span>
                <span className="ml-1 px-1.5 py-0.2 bg-slate-900/60 rounded text-[10px]">
                  {categories.length || 27}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("reviews")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "reviews"
                    ? "bg-brand-primary text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Reviews & Photos</span>
                <span className="ml-1 px-1.5 py-0.2 bg-slate-900/60 rounded text-[10px]">
                  {reviews.length || 3}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("homepage")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "homepage"
                    ? "bg-brand-primary text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Homepage</span>
              </button>

              <button
                onClick={() => setActiveTab("blogs")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === "blogs"
                    ? "bg-brand-primary text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Blogs</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-300 hidden lg:inline">
              {adminUser?.email || "ridaoptical@gmail.com"}
            </span>
            <Link
              href="/"
              target="_blank"
              className="text-xs text-slate-300 hover:text-white flex items-center gap-1 font-semibold"
            >
              <span>View Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Sidebar (White base + Blue theme text) */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-white text-brand-navy shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-blue-100">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/images/rida-optical-logo.jpg"
                  alt="Rida Optical"
                  width={60}
                  height={32}
                  className="h-7 w-auto object-contain"
                />
                <div>
                  <p className="text-sm font-black text-brand-navy uppercase leading-none">
                    Rida Optical
                  </p>
                  <span className="text-[10px] font-semibold text-brand-primary">
                    Admin Panel
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close admin menu"
                className="p-1.5 rounded-lg text-brand-navy hover:bg-blue-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
              {[
                {
                  id: "orders" as const,
                  label: "Orders Management",
                  count: stats?.total_orders ?? orders.length,
                  icon: Package,
                },
                {
                  id: "products" as const,
                  label: "Products Catalog",
                  count: products.length || 17,
                  icon: Glasses,
                },
                {
                  id: "categories" as const,
                  label: "Categories",
                  count: categories.length || 27,
                  icon: Layers,
                },
                {
                  id: "reviews" as const,
                  label: "Reviews & Photos",
                  count: reviews.length || 3,
                  icon: MessageCircle,
                },
                {
                  id: "homepage" as const,
                  label: "Homepage Editor",
                  count: null,
                  icon: LayoutDashboard,
                },
                {
                  id: "blogs" as const,
                  label: "Blogs",
                  count: null,
                  icon: BookOpen,
                },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                      isActive
                        ? "bg-brand-primary text-white shadow-xs"
                        : "text-brand-navy hover:bg-brand-primary/10 hover:text-brand-primary"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== null && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-brand-primary/10 text-brand-primary"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-blue-100 space-y-2">
              <p className="text-[11px] font-medium text-brand-primary truncate px-1">
                {adminUser?.email || "ridaoptical@gmail.com"}
              </p>
              <Link
                href="/"
                target="_blank"
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-brand-primary/30 text-brand-primary hover:bg-brand-primary/5 text-xs font-bold"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Store</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {activeTab === "homepage" && <HomepageSettingsEditor token={token} />}
        {activeTab === "blogs" && <BlogManager token={token} />}

        {/* =================================================================== */}
        {/* TAB 1: ORDERS MANAGEMENT                                            */}
        {/* =================================================================== */}
        {activeTab === "orders" && (
          <>
            {/* KPI Stats Grid */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
                  <Package className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {stats?.total_orders ?? orders.length}
                </div>
                <p className="text-[11px] text-slate-400">All-time lifetime orders</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-amber-600">
                  <span className="text-xs font-bold uppercase tracking-wider">Pending COD</span>
                  <Clock className="w-4 h-4" />
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {stats?.pending_orders ?? orders.filter((o) => o.status === "pending").length}
                </div>
                <p className="text-[11px] text-slate-400">Awaiting optician dispatch</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-purple-600">
                  <span className="text-xs font-bold uppercase tracking-wider">Dispatched</span>
                  <Truck className="w-4 h-4" />
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {stats?.dispatched_orders ?? orders.filter((o) => o.status === "dispatched").length}
                </div>
                <p className="text-[11px] text-slate-400">In courier transit (TCS / Leopards)</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
                <div className="flex items-center justify-between text-emerald-600">
                  <span className="text-xs font-bold uppercase tracking-wider">Revenue</span>
                  <span className="text-[11px] font-black uppercase">PKR</span>
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {stats?.total_revenue_pkr ? formatPricePKR(stats.total_revenue_pkr) : "Rs. 0"}
                </div>
                <p className="text-[11px] text-slate-400">Gross order sales volume</p>
              </div>
            </section>

            {/* Orders Table Container */}
            <section className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Status Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {["all", "pending", "processing", "dispatched", "completed", "cancelled"].map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shrink-0 ${
                          statusFilter === st
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>

                {/* Search Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (token) loadOrdersData(token);
                  }}
                  className="flex items-center gap-2"
                >
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search order #, customer, city..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-primary w-56 sm:w-64"
                    />
                  </div>
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => token && loadOrdersData(token)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? "animate-spin" : ""}`} />
                  </button>
                </form>
              </div>

              {loadingOrders ? (
                <div className="py-20 text-center space-y-2">
                  <RefreshCw className="w-6 h-6 text-brand-primary animate-spin mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">
                    Loading orders from Neon PostgreSQL...
                  </p>
                </div>
              ) : orders.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <Package className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-bold text-slate-700">No Orders Found</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    No orders match your filter criteria.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Order #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Total Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Courier / Tracking</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map((o) => (
                        <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">
                            {o.order_number}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{o.customer_name}</div>
                            <div className="text-[11px] text-slate-400">{o.customer_phone}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-600 font-medium">
                            {o.shipping_city}
                          </td>
                          <td className="py-3 px-4 text-slate-600 font-semibold">
                            {o.items_count} {o.items_count === 1 ? "item" : "items"}
                          </td>
                          <td className="py-3 px-4 font-black text-brand-primary">
                            {formatPricePKR(o.total_amount_pkr)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusBadge(
                                o.status
                              )}`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[11px] text-slate-500">
                            {o.tracking_number ? (
                              <div>
                                <span className="font-semibold text-slate-800">
                                  {o.courier_name || "Courier"}:
                                </span>{" "}
                                <span className="font-mono">{o.tracking_number}</span>
                              </div>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {o.whatsapp_url && (
                                <a
                                  href={o.whatsapp_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="Chat on WhatsApp"
                                  className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </a>
                              )}
                              <button
                                onClick={() => handleViewDetail(o.order_number)}
                                title="View Details"
                                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleOpenStatusModal(o)}
                                title="Update Status & Tracking"
                                className="p-1.5 rounded-lg bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* =================================================================== */}
        {/* TAB 2: PRODUCTS CATALOG & EASY PRODUCT ADDITION                     */}
        {/* =================================================================== */}
        {activeTab === "products" && (
          <section className="space-y-6">
            {/* Top Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Glasses className="w-5 h-5 text-brand-primary" />
                  <span>Eyewear Catalog Management</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Easily add new optical frames, update prices, manage stock, and color variations.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsAddProductOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Category:
                </span>
                <select
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="text-xs p-2 rounded-xl border border-slate-300 font-semibold focus:outline-none focus:border-brand-primary"
                >
                  <option value="all">All Categories</option>
                  <option value="eye-glasses">Eye Glasses</option>
                  <option value="sunglasses">Sunglasses</option>
                  <option value="reading-glasses">Reading Glasses</option>
                  <option value="computer-glasses">Computer Glasses</option>
                  <option value="contatc-lenses">Contact Lenses</option>
                </select>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (token) loadProductsData(token);
                }}
                className="flex items-center gap-2"
              >
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search title, SKU, or category..."
                    value={productSearchQuery}
                    onChange={(e) => setProductSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-primary w-56 sm:w-64"
                  />
                </div>
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => token && loadProductsData(token)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingProducts ? "animate-spin" : ""}`} />
                </button>
              </form>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              {loadingProducts ? (
                <div className="py-20 text-center space-y-2">
                  <RefreshCw className="w-6 h-6 text-brand-primary animate-spin mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">
                    Loading catalog from Neon PostgreSQL...
                  </p>
                </div>
              ) : products.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <Glasses className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-bold text-slate-700">No Products Found</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Click &quot;Add New Product&quot; to publish optical frames into your store catalog.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Frame</th>
                        <th className="py-3 px-4">Product Title</th>
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price (PKR)</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4">Variations</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4">
                            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 overflow-hidden relative shrink-0 flex items-center justify-center">
                              <img
                                src={getOptimizedImageUrl(p.image_url, { width: 200 })}
                                alt={p.title}
                                onError={(e) => {
                                  e.currentTarget.src = "/images/placeholder-frame.svg";
                                }}
                                className="w-full h-full object-contain p-0.5"
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">{p.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              /product/{p.slug}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-600">
                            {p.sku}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                              {p.primary_category}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-black text-brand-primary">
                            {formatPricePKR(p.base_price_pkr)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                p.stock_status === "instock"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              {p.stock_status === "instock" ? "In Stock" : "Out of Stock"}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 font-semibold">
                            {p.variations_count} {p.variations_count === 1 ? "color" : "colors"}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                href={`/product/${p.slug}`}
                                target="_blank"
                                title="View in Storefront"
                                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                              <button
                                onClick={() => handleOpenEditProduct(p.id)}
                                title="Edit Product"
                                className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id, p.title)}
                                title="Delete Product"
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* TAB 3: CATEGORIES MANAGEMENT                                        */}
        {/* =================================================================== */}
        {activeTab === "categories" && (
          <section className="space-y-6">
            {/* Top Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-brand-primary" />
                  <span>Product Categories Management</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Create new categories, organize frame styles, and manage store navigation taxonomy.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsAddCategoryOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Category</span>
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search categories by name or slug..."
                  value={categorySearchQuery}
                  onChange={(e) => setCategorySearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-primary"
                />
              </div>

              <button
                type="button"
                onClick={() => loadCategoriesData()}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                title="Refresh Categories"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingCategories ? "animate-spin" : ""}`} />
              </button>
            </div>

            {/* Categories Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              {loadingCategories ? (
                <div className="py-20 text-center space-y-2">
                  <RefreshCw className="w-6 h-6 text-brand-primary animate-spin mx-auto" />
                  <p className="text-xs text-slate-500 font-semibold">Loading categories...</p>
                </div>
              ) : categories.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <Tag className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-bold text-slate-700">No Categories Found</h3>
                  <p className="text-xs text-slate-400">Click &quot;Add New Category&quot; to create one.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">ID</th>
                        <th className="py-3 px-4">Category Name</th>
                        <th className="py-3 px-4">Slug</th>
                        <th className="py-3 px-4">Product Count</th>
                        <th className="py-3 px-4">Parent Category</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {categories
                        .filter(
                          (c) =>
                            !categorySearchQuery.trim() ||
                            c.name.toLowerCase().includes(categorySearchQuery.toLowerCase()) ||
                            c.slug.toLowerCase().includes(categorySearchQuery.toLowerCase())
                        )
                        .map((cat) => {
                          const parentName = cat.parent_id
                            ? categories.find((c) => c.id === cat.parent_id)?.name || `#${cat.parent_id}`
                            : "None (Root)";
                          return (
                            <tr key={cat.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="py-3 px-4 font-mono font-semibold text-slate-400">
                                {cat.id}
                              </td>
                              <td className="py-3 px-4 font-bold text-slate-900">
                                {cat.name}
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                                /category/{cat.slug}
                              </td>
                              <td className="py-3 px-4 font-semibold text-slate-700">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                                  {cat.product_count} products
                                </span>
                              </td>
                              <td className="py-3 px-4 text-slate-500 text-[11px]">
                                {parentName}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <Link
                                    href={`/category/${cat.slug}`}
                                    target="_blank"
                                    title="View Category Page"
                                    className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </Link>
                                  <button
                                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                                    title="Delete Category"
                                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* =================================================================== */}
        {/* TAB 4: REVIEWS & PHOTOS MANAGEMENT                                  */}
        {/* =================================================================== */}
        {activeTab === "reviews" && (
          <section className="space-y-6">
            {/* Top Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
              <div>
                <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-brand-primary" />
                  <span>Customer Reviews & Photos Management</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish customer feedback, WhatsApp screenshot unboxings, and photo reviews on the storefront.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsAddReviewOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Review Image</span>
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search reviews by customer, city, or frame..."
                  value={reviewSearchQuery}
                  onChange={(e) => setReviewSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-primary"
                />
              </div>

              <button
                type="button"
                onClick={() => loadReviewsData()}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                title="Refresh Reviews"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingReviews ? "animate-spin" : ""}`} />
              </button>
            </div>

            {/* Reviews Cards Grid */}
            {loadingReviews ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-20 text-center space-y-2">
                <RefreshCw className="w-6 h-6 text-brand-primary animate-spin mx-auto" />
                <p className="text-xs text-slate-500 font-semibold">Loading reviews...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-20 text-center space-y-3">
                <MessageCircle className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-700">No Reviews Found</h3>
                <p className="text-xs text-slate-400">Click &quot;Add Review Image&quot; to add your first customer review.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reviews
                  .filter((r) => {
                    if (!reviewSearchQuery.trim()) return true;
                    const q = reviewSearchQuery.toLowerCase();
                    return (
                      r.customer_name.toLowerCase().includes(q) ||
                      (r.city && r.city.toLowerCase().includes(q)) ||
                      (r.product_name && r.product_name.toLowerCase().includes(q)) ||
                      (r.comment && r.comment.toLowerCase().includes(q))
                    );
                  })
                  .map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Image Preview */}
                        <div className="relative w-full h-56 bg-slate-900 overflow-hidden flex items-center justify-center group">
                          {rev.image_url ? (
                            <Image
                              src={rev.image_url}
                              alt={rev.customer_name}
                              fill
                              className="object-contain"
                              sizes="(max-width: 768px) 100vw, 33vw"
                            />
                          ) : (
                            <div className="text-xs text-slate-400">No screenshot attached</div>
                          )}
                          <a
                            href={rev.image_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors backdrop-blur-xs"
                            title="Open original image"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>

                        {/* Content */}
                        <div className="p-5 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                                <span>{rev.customer_name}</span>
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              </h4>
                              {rev.city && (
                                <span className="text-[11px] text-slate-400 font-medium">
                                  {rev.city}, Pakistan
                                </span>
                              )}
                            </div>
                            <div className="flex items-center text-amber-500">
                              {[...Array(rev.rating || 5)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-current" />
                              ))}
                            </div>
                          </div>

                          {rev.product_name && (
                            <div className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-brand-primary text-[11px] font-bold">
                              Frame: {rev.product_name}
                            </div>
                          )}

                          {rev.comment && (
                            <p className="text-xs text-slate-600 italic leading-relaxed border-l-2 border-slate-200 pl-3">
                              &ldquo;{rev.comment}&rdquo;
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-[11px] text-slate-400">
                          {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : "Verified Customer"}
                        </span>
                        <button
                          onClick={() => handleDeleteReview(rev.id, rev.customer_name)}
                          className="flex items-center gap-1 text-rose-600 hover:text-rose-700 font-bold px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* =================================================================== */}
      {/* MODAL: ADD NEW PRODUCT                                              */}
      {/* =================================================================== */}
      {isAddProductOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Glasses className="w-6 h-6 text-brand-primary" />
                  <span>Add New Optical Product</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Publish a new frame into Neon PostgreSQL & store catalog instantly.
                </p>
              </div>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {productMessage && (
              <div
                className={`p-4 rounded-xl text-xs font-bold ${
                  productMessage.isError
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {productMessage.text}
              </div>
            )}

            <form onSubmit={handleCreateProductSubmit} className="space-y-6">
              {/* Section 1: Basic Information */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                  1. Product Details
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Balenciaga Geometric Hexagon Eyeglasses"
                      value={productForm.title}
                      onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Category *
                    </label>
                    <select
                      value={productForm.category_slug}
                      onChange={(e) =>
                        setProductForm({ ...productForm, category_slug: e.target.value })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                    >
                      {categories.length > 0 ? (
                        categories.map((c) => (
                          <option key={c.id} value={c.slug}>
                            {c.name}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="eye-glasses">Eye Glasses</option>
                          <option value="sunglasses">Sunglasses</option>
                          <option value="reading-glasses">Reading Glasses</option>
                          <option value="computer-glasses">Computer Glasses</option>
                          <option value="contatc-lenses">Contact Lenses</option>
                        </>
                      )}
                    </select>
                    {categories.length > 0 && (
                      <div className="mt-2">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                          Or Select Multiple Categories
                        </span>
                        <div className="max-h-28 overflow-y-auto grid grid-cols-2 gap-1.5 p-2 rounded-xl border border-slate-200 bg-slate-50">
                          {categories.map((c) => {
                            const checked = productForm.category_ids.includes(c.id);
                            return (
                              <label
                                key={c.id}
                                className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    setProductForm((prev) => ({
                                      ...prev,
                                      category_ids: checked
                                        ? prev.category_ids.filter((id) => id !== c.id)
                                        : [...prev.category_ids, c.id],
                                    }));
                                  }}
                                  className="rounded border-slate-300 text-brand-primary"
                                />
                                <span className="truncate">{c.name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      SKU Code (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Auto-generated if left empty"
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Base Price (PKR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={100}
                      value={productForm.base_price_pkr}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          base_price_pkr: Number(e.target.value),
                        })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Sale Price (PKR) (Optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Leave empty if regular price"
                      value={productForm.sale_price_pkr ?? ""}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          sale_price_pkr: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.has_prescription_support}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          has_prescription_support: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                    />
                    <span>Compatible with Prescription Lenses (Single / Bifocal / Progressive)</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.is_featured}
                      onChange={(e) =>
                        setProductForm({ ...productForm, is_featured: e.target.checked })
                      }
                      className="rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                    />
                    <span>Feature on Store Homepage</span>
                  </label>
                </div>
              </div>

              {/* Section 2: Media & Image */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                  2. Primary Product Image
                </h4>

                <ImageUploadButton
                  token={token}
                  value={productForm.primary_image_url}
                  folder="/rida-optical/products"
                  label="Choose Product Image"
                  onChange={(url) =>
                    setProductForm({ ...productForm, primary_image_url: url })
                  }
                />
              </div>

              {/* Section 3: Color Variations */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    3. Color Variations & Swatches
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddVariation}
                    className="text-xs text-brand-primary font-bold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Color</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {productForm.variations.map((v, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80"
                    >
                      <input
                        type="color"
                        value={v.color_hex}
                        onChange={(e) =>
                          handleVariationChange(idx, "color_hex", e.target.value)
                        }
                        className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0.5"
                      />
                      <input
                        type="text"
                        placeholder="Color Name (e.g. Matte Black)"
                        value={v.color_name}
                        onChange={(e) =>
                          handleVariationChange(idx, "color_name", e.target.value)
                        }
                        className="flex-1 text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-primary"
                      />
                      <input
                        type="number"
                        placeholder="Price PKR"
                        value={v.price_pkr ?? productForm.base_price_pkr}
                        onChange={(e) =>
                          handleVariationChange(idx, "price_pkr", Number(e.target.value))
                        }
                        className="w-28 text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-primary"
                      />
                      {productForm.variations.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVariation(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 4: Descriptions */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                  4. Description
                </h4>

                <div>
                  <textarea
                    rows={3}
                    placeholder="Enter complete product specifications, frame material (acetate, TR90, titanium), fit, and styling details..."
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingProduct}
                  className="px-6 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-hover shadow-md transition-all disabled:opacity-50"
                >
                  {creatingProduct ? "Publishing Product..." : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: EDIT PRODUCT                                                 */}
      {/* =================================================================== */}
      {isEditProductOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Edit3 className="w-6 h-6 text-brand-primary" />
                  <span>Edit Product #{editProductId}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update optical frame specs, prices, variations, and catalog details.
                </p>
              </div>
              <button
                onClick={() => setIsEditProductOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editProductMessage && (
              <div
                className={`p-4 rounded-xl text-xs font-bold ${
                  editProductMessage.isError
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {editProductMessage.text}
              </div>
            )}

            <form onSubmit={handleUpdateProductSubmit} className="space-y-6">
              {/* Section 1: Basic Information */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                  1. Product Details
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={editProductForm.title}
                      onChange={(e) =>
                        setEditProductForm({ ...editProductForm, title: e.target.value })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Category *
                    </label>
                    <select
                      value={editProductForm.category_slug}
                      onChange={(e) =>
                        setEditProductForm({ ...editProductForm, category_slug: e.target.value })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                    >
                      {categories.length > 0 ? (
                        categories.map((c) => (
                          <option key={c.id} value={c.slug}>
                            {c.name}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="eye-glasses">Eye Glasses</option>
                          <option value="sunglasses">Sunglasses</option>
                          <option value="reading-glasses">Reading Glasses</option>
                          <option value="computer-glasses">Computer Glasses</option>
                          <option value="contatc-lenses">Contact Lenses</option>
                        </>
                      )}
                    </select>
                    {categories.length > 0 && (
                      <div className="mt-2">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                          Or Select Multiple Categories
                        </span>
                        <div className="max-h-28 overflow-y-auto grid grid-cols-2 gap-1.5 p-2 rounded-xl border border-slate-200 bg-slate-50">
                          {categories.map((c) => {
                            const checked = productForm.category_ids.includes(c.id);
                            return (
                              <label
                                key={c.id}
                                className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    setProductForm((prev) => ({
                                      ...prev,
                                      category_ids: checked
                                        ? prev.category_ids.filter((id) => id !== c.id)
                                        : [...prev.category_ids, c.id],
                                    }));
                                  }}
                                  className="rounded border-slate-300 text-brand-primary"
                                />
                                <span className="truncate">{c.name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      SKU Code
                    </label>
                    <input
                      type="text"
                      value={editProductForm.sku}
                      onChange={(e) =>
                        setEditProductForm({ ...editProductForm, sku: e.target.value })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Base Price (PKR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={100}
                      value={editProductForm.base_price_pkr}
                      onChange={(e) =>
                        setEditProductForm({
                          ...editProductForm,
                          base_price_pkr: Number(e.target.value),
                        })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Sale Price (PKR) (Optional)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 1999 (Leave empty if no sale)"
                      value={editProductForm.sale_price_pkr ?? ""}
                      onChange={(e) =>
                        setEditProductForm({
                          ...editProductForm,
                          sale_price_pkr: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Stock Status
                    </label>
                    <select
                      value={editProductForm.stock_status}
                      onChange={(e) =>
                        setEditProductForm({ ...editProductForm, stock_status: e.target.value })
                      }
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                    >
                      <option value="instock">In Stock</option>
                      <option value="outofstock">Out of Stock</option>
                      <option value="onbackorder">Backorder</option>
                    </select>
                    {categories.length > 0 && (
                      <div className="mt-2">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                          Or Select Multiple Categories
                        </span>
                        <div className="max-h-28 overflow-y-auto grid grid-cols-2 gap-1.5 p-2 rounded-xl border border-slate-200 bg-slate-50">
                          {categories.map((c) => {
                            const checked = productForm.category_ids.includes(c.id);
                            return (
                              <label
                                key={c.id}
                                className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    setProductForm((prev) => ({
                                      ...prev,
                                      category_ids: checked
                                        ? prev.category_ids.filter((id) => id !== c.id)
                                        : [...prev.category_ids, c.id],
                                    }));
                                  }}
                                  className="rounded border-slate-300 text-brand-primary"
                                />
                                <span className="truncate">{c.name}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editProductForm.has_prescription_support}
                        onChange={(e) =>
                          setEditProductForm({
                            ...editProductForm,
                            has_prescription_support: e.target.checked,
                          })
                        }
                        className="rounded text-brand-primary focus:ring-brand-primary w-4 h-4"
                      />
                      <span>Supports Custom Optical Prescription Lenses</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={editProductForm.is_featured}
                        onChange={(e) =>
                          setEditProductForm({
                            ...editProductForm,
                            is_featured: e.target.checked,
                          })
                        }
                        className="rounded text-brand-primary focus:ring-brand-primary w-4 h-4"
                      />
                      <span>Feature on Store Homepage</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Section 2: Media & Image */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                  2. Primary Product Image (ImageKit CDN or URL)
                </h4>

                <ImageUploadButton
                  token={token}
                  value={editProductForm.primary_image_url}
                  folder="/rida-optical/products"
                  label="Choose Product Image"
                  onChange={(url) =>
                    setEditProductForm({ ...editProductForm, primary_image_url: url })
                  }
                />
              </div>

              {/* Section 3: Descriptions */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1.5">
                  3. Description
                </h4>

                <div>
                  <textarea
                    rows={3}
                    placeholder="Enter complete product specifications..."
                    value={editProductForm.description}
                    onChange={(e) =>
                      setEditProductForm({ ...editProductForm, description: e.target.value })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditProductOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingProduct}
                  className="px-6 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-hover shadow-md transition-all disabled:opacity-50"
                >
                  {updatingProduct ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD NEW CATEGORY                                             */}
      {/* =================================================================== */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Tag className="w-6 h-6 text-brand-primary" />
                  <span>Add New Product Category</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Create a new category for frames, sunglasses, or lenses.
                </p>
              </div>
              <button
                onClick={() => setIsAddCategoryOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {categoryMessage && (
              <div
                className={`p-4 rounded-xl text-xs font-bold ${
                  categoryMessage.isError
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {categoryMessage.text}
              </div>
            )}

            <form onSubmit={handleCreateCategorySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Polarized Sunglasses, Titanium Frames"
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, name: e.target.value })
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Category Slug (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Auto-generated from name if empty"
                  value={categoryForm.slug}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, slug: e.target.value })
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Parent Category (Optional)
                </label>
                <select
                  value={categoryForm.parent_id ?? ""}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      parent_id: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                >
                  <option value="">None (Top-Level Category)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief description of this category for store SEO..."
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, description: e.target.value })
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddCategoryOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCategory}
                  className="px-6 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-hover shadow-md transition-all disabled:opacity-50"
                >
                  {creatingCategory ? "Creating Category..." : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD NEW CUSTOMER REVIEW & SCREENSHOT                         */}
      {/* =================================================================== */}
      {isAddReviewOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <MessageCircle className="w-6 h-6 text-brand-primary" />
                  <span>Add Customer Review & Screenshot</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Publish a new WhatsApp review or unboxing picture to the storefront.
                </p>
              </div>
              <button
                onClick={() => setIsAddReviewOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {reviewMessage && (
              <div
                className={`p-4 rounded-xl text-xs font-bold ${
                  reviewMessage.isError
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {reviewMessage.text}
              </div>
            )}

            <form onSubmit={handleCreateReviewSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Usman Ghani"
                    value={reviewForm.customer_name}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, customer_name: e.target.value })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    City (Pakistan)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Karachi, Lahore, Islamabad"
                    value={reviewForm.city}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, city: e.target.value })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Rating (Stars)
                  </label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, rating: Number(e.target.value) })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                  >
                    <option value={5}>★★★★★ (5 Stars - Excellent)</option>
                    <option value={4}>★★★★☆ (4 Stars - Good)</option>
                    <option value={3}>★★★☆☆ (3 Stars - Average)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Frame / Product Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Maybach Rimless / Cartier Frame"
                    value={reviewForm.product_name}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, product_name: e.target.value })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Review Screenshot Image *
                </label>
                <ImageUploadButton
                  token={token}
                  value={reviewForm.image_url}
                  folder="/rida-optical/reviews"
                  label="Choose Screenshot"
                  onChange={(url) =>
                    setReviewForm({ ...reviewForm, image_url: url })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Customer Comment / WhatsApp Chat Feedback
                </label>
                <textarea
                  rows={3}
                  placeholder="Paste what the customer said (e.g. Frame receive ho gaya hay, quality bohot zabardast hay...)"
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, comment: e.target.value })
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddReviewOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingReview}
                  className="px-6 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-hover shadow-md transition-all disabled:opacity-50"
                >
                  {creatingReview ? "Adding Review..." : "Add Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ORDER DETAIL                                                 */}
      {/* =================================================================== */}
      {selectedOrderDetail && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Order Details — {selectedOrderDetail.order_number}
                </h3>
                <span className="text-xs text-slate-400">
                  Placed on {selectedOrderDetail.created_at}
                </span>
              </div>
              <button
                onClick={() => setSelectedOrderDetail(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Box */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Customer & Shipping Destination
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
                <div>
                  <strong>Full Name:</strong> {selectedOrderDetail.customer.full_name}
                </div>
                <div>
                  <strong>Phone:</strong> {selectedOrderDetail.customer.phone}
                </div>
                <div>
                  <strong>City:</strong> {selectedOrderDetail.shipping_city}
                </div>
                <div>
                  <strong>Address:</strong> {selectedOrderDetail.shipping_address}
                </div>
                {selectedOrderDetail.order_notes && (
                  <div className="sm:col-span-2 text-amber-700 bg-amber-50 p-2 rounded-lg">
                    <strong>Customer Notes:</strong> {selectedOrderDetail.order_notes}
                  </div>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Order Items & Optical Specifications
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
                {selectedOrderDetail.items.map((it) => (
                  <div key={it.id} className="p-3.5 flex justify-between items-start gap-4 text-xs">
                    <div>
                      <strong className="text-slate-900">{it.product_title}</strong>
                      {it.variation_title && (
                        <div className="text-[11px] text-slate-500">
                          Color: {it.variation_title} × {it.quantity}
                        </div>
                      )}
                      {it.has_prescription && (
                        <div className="mt-1 text-[11px] text-brand-primary font-semibold">
                          Prescription Lens Included (+{formatPricePKR(it.optical_surcharge)})
                          {it.prescription_text && (
                            <div className="text-slate-600 font-mono text-[10px] mt-0.5">
                              {it.prescription_text}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="font-bold text-slate-900 whitespace-nowrap">
                      {formatPricePKR(it.line_total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-bold">{formatPricePKR(selectedOrderDetail.subtotal_pkr)}</span>
              </div>
              {selectedOrderDetail.discount_pkr > 0 && (
                <div className="flex justify-between text-green-700 font-bold">
                  <span>Coupon Discount:</span>
                  <span>-{formatPricePKR(selectedOrderDetail.discount_pkr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Fee:</span>
                <span className="font-bold">{formatPricePKR(selectedOrderDetail.shipping_fee_pkr)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Amount (COD):</span>
                <span className="text-brand-primary">
                  {formatPricePKR(selectedOrderDetail.total_amount_pkr)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedOrderDetail(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: UPDATE STATUS                                                */}
      {/* =================================================================== */}
      {statusModalOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                Update Order #{statusModalOrder.order_number}
              </h3>
              <button
                onClick={() => setStatusModalOrder(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-semibold"
                >
                  <option value="pending">Pending (Awaiting fulfillment)</option>
                  <option value="processing">Processing (Optician laboratory edging)</option>
                  <option value="dispatched">Dispatched (Handed to courier)</option>
                  <option value="completed">Completed (Delivered & COD Collected)</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Courier Name
                </label>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  placeholder="e.g. TCS Express, Leopards Courier, Trax"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Tracking / Consignment Number
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. TCS-7788991122"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-brand-primary font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStatusModalOrder(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="px-5 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold hover:bg-brand-hover transition-colors disabled:opacity-50"
                >
                  {updatingStatus ? "Saving..." : "Save Status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
