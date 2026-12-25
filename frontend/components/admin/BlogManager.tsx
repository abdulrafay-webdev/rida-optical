"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BlogPost,
  loadBlogs,
  saveBlogs,
  slugifyBlogTitle,
} from "@/lib/blogs";
import ImageUploadButton from "@/components/admin/ImageUploadButton";
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  Bold,
  Italic,
  Underline,
  List,
  Heading2,
  Link2,
  CheckCircle,
  ExternalLink,
  X,
} from "lucide-react";

export default function BlogManager({ token }: { token: string | null }) {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("/images/for mens coollection.jpeg");
  const [author, setAuthor] = useState("Rida Optical Team");

  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setBlogs(loadBlogs());
  }, []);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setExcerpt("");
    setCoverImage("/images/for mens coollection.jpeg");
    setAuthor("Rida Optical Team");
    if (editorRef.current) editorRef.current.innerHTML = "";
    setShowForm(false);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setExcerpt(post.excerpt);
    setCoverImage(post.coverImage);
    setAuthor(post.author);
    setShowForm(true);
    setTimeout(() => {
      if (editorRef.current) editorRef.current.innerHTML = post.contentHtml;
    }, 0);
  };

  const execFormat = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const html = editorRef.current?.innerHTML?.trim() || "<p></p>";
    const slug = slugifyBlogTitle(title) || `blog-${Date.now()}`;

    let updated: BlogPost[];
    if (editingId) {
      updated = blogs.map((b) =>
        b.id === editingId
          ? {
              ...b,
              title: title.trim(),
              slug,
              excerpt: excerpt.trim(),
              contentHtml: html,
              coverImage,
              author: author.trim() || "Rida Optical Team",
            }
          : b
      );
      flash("Blog post updated!");
    } else {
      const newPost: BlogPost = {
        id: `blog-${Date.now()}`,
        title: title.trim(),
        slug,
        excerpt: excerpt.trim(),
        contentHtml: html,
        coverImage,
        author: author.trim() || "Rida Optical Team",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      updated = [newPost, ...blogs];
      flash("Blog post published!");
    }

    setBlogs(updated);
    saveBlogs(updated);
    resetForm();
  };

  const handleDelete = (id: string) => {
    const updated = blogs.filter((b) => b.id !== id);
    setBlogs(updated);
    saveBlogs(updated);
    flash("Blog post deleted.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-gray-900">Blog Manager</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Create and edit rich-text blog articles displayed on your storefront at /blog.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Blog Post</span>
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-green-800 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="text-sm font-extrabold text-gray-900">
              {editingId ? "Edit Blog Post" : "Create New Blog Post"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                Blog Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Best Glasses for Computer Work"
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                Author
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">
              Short Excerpt / Summary
            </label>
            <input
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A brief 1-2 sentence preview shown on the blog list..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1.5">
              Cover Image
            </label>
            <ImageUploadButton
              token={token}
              value={coverImage}
              folder="/rida-optical/blogs"
              label="Choose Cover Image"
              onChange={(url) => setCoverImage(url)}
            />
          </div>

          {/* Rich Text Editor */}
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1.5">
              Blog Content (Rich Text) *
            </label>
            <div className="border border-gray-300 rounded-xl overflow-hidden">
              <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-50 border-b border-gray-200">
                <button
                  type="button"
                  onClick={() => execFormat("bold")}
                  title="Bold"
                  className="p-1.5 rounded hover:bg-white text-gray-700"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("italic")}
                  title="Italic"
                  className="p-1.5 rounded hover:bg-white text-gray-700"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("underline")}
                  title="Underline"
                  className="p-1.5 rounded hover:bg-white text-gray-700"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("formatBlock", "H2")}
                  title="Heading"
                  className="p-1.5 rounded hover:bg-white text-gray-700"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => execFormat("insertUnorderedList")}
                  title="Bullet List"
                  className="p-1.5 rounded hover:bg-white text-gray-700"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const url = window.prompt("Enter link URL:");
                    if (url) execFormat("createLink", url);
                  }}
                  title="Insert Link"
                  className="p-1.5 rounded hover:bg-white text-gray-700"
                >
                  <Link2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                className="min-h-[180px] p-4 text-sm text-gray-800 focus:outline-none prose prose-sm max-w-none bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editingId ? "Update Post" : "Publish Post"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Blog List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {blogs.map((post) => (
          <div
            key={post.id}
            className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 shadow-xs"
          >
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-24 h-24 rounded-lg object-cover bg-gray-50 border border-gray-100 shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-gray-900 line-clamp-1">
                  {post.title}
                </h4>
                <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                  {post.excerpt}
                </p>
                <span className="inline-block text-[10px] text-brand-primary font-semibold mt-1">
                  {post.createdAt} • {post.author}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Link
                  href={`/blog/${post.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-primary hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>View</span>
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-700 hover:text-brand-primary ml-2"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-red-500 hover:text-red-700 ml-auto"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
