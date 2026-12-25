"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BlogPost, DEFAULT_BLOGS, loadBlogs } from "@/lib/blogs";
import { ArrowRight, Calendar } from "lucide-react";

export default function BlogListPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>(DEFAULT_BLOGS);

  useEffect(() => {
    setBlogs(loadBlogs());
  }, []);

  return (
    <section className="py-12 sm:py-16 bg-brand-surface/50 min-h-[70vh]">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">
            Rida Optical Journal
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-brand-navy mt-1">
            Eyewear Guides & Optical Blog
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-2">
            Tips on choosing frames, understanding prescriptions, blue-cut screen protection, and eye care.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-lg hover:border-brand-primary/40 transition-all flex flex-col"
            >
              <div className="relative w-full aspect-square bg-gray-50 overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-primary mb-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{post.createdAt}</span>
                  </div>
                  <h2 className="text-base font-extrabold text-gray-900 group-hover:text-brand-primary transition-colors line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-xs text-gray-500 mt-2 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary pt-2 border-t border-gray-100">
                  <span>Read Full Article</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
