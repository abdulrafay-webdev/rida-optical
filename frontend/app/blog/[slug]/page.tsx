"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BlogPost, DEFAULT_BLOGS, loadBlogs } from "@/lib/blogs";
import { ArrowLeft, Calendar, User } from "lucide-react";

export default function BlogDetailPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const all = loadBlogs();
    const found =
      all.find((b) => b.slug === slug) ||
      DEFAULT_BLOGS.find((b) => b.slug === slug) ||
      null;
    setPost(found);
    setLoaded(true);
  }, [slug]);

  if (!loaded) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-gray-500">
        Loading article...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-black text-gray-900">Blog Post Not Found</h1>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-primary text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Blogs</span>
        </Link>
      </div>
    );
  }

  return (
    <article className="py-10 sm:py-14 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:underline mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Blog</span>
        </Link>

        <h1 className="text-2xl sm:text-4xl font-black text-brand-navy leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-4 pb-6 border-b border-gray-200">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-brand-primary" />
            {post.createdAt}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-brand-primary" />
            {post.author}
          </span>
        </div>

        {post.coverImage && (
          <div className="my-8 rounded-2xl overflow-hidden bg-gray-50 border border-gray-100">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full max-h-[460px] object-contain mx-auto"
            />
          </div>
        )}

        <div
          className="prose prose-sm sm:prose-base max-w-none text-gray-700 leading-relaxed prose-headings:text-brand-navy prose-a:text-brand-primary"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </div>
    </article>
  );
}
