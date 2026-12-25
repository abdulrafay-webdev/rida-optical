export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  coverImage: string;
  author: string;
  createdAt: string;
}

export const BLOGS_STORAGE_KEY = "rida_optical_blogs";

export const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: "guide-choosing-right-frame",
    title: "How to Choose the Perfect Eyeglass Frame for Your Face Shape",
    slug: "how-to-choose-perfect-eyeglass-frame",
    excerpt:
      "A practical guide to matching round, square, oval, and heart-shaped faces with the most comfortable and flattering spectacle frames.",
    contentHtml: `
      <h2>Why Face Shape Matters</h2>
      <p>Choosing the right frame balances your facial proportions and keeps your glasses comfortable all day long.</p>
      <ul>
        <li><strong>Round Face:</strong> Try angular square or rectangular frames to add definition.</li>
        <li><strong>Square Face:</strong> Soften sharp angles with round or oval frames.</li>
        <li><strong>Oval Face:</strong> Almost any style works well — from aviators to classic wayfarers.</li>
      </ul>
      <p>Need help picking a frame? Message our optical team on WhatsApp at <strong>+92 321 2318001</strong>.</p>
    `,
    coverImage: "/images/for mens coollection.jpeg",
    author: "Rida Optical Team",
    createdAt: "2026-12-20",
  },
  {
    id: "blue-cut-vs-transition",
    title: "Blue-Cut Screen Glasses vs. Transition Lenses: Which Do You Need?",
    slug: "blue-cut-vs-transition-lenses",
    excerpt:
      "Compare indoor blue-light screen protection with adaptive outdoor photochromic transition lenses to find the right pair for your lifestyle.",
    contentHtml: `
      <h2>Blue-Cut Screen Protection</h2>
      <p>If you spend hours on a laptop, monitor, or smartphone, blue-cut anti-glare lenses help reduce digital eye strain and improve visual comfort.</p>
      <h2>Photochromic Transition Lenses</h2>
      <p>Transition lenses stay crystal clear indoors and automatically darken in sunlight outdoors — ideal for daily commuters.</p>
      <p>Use code <strong>OFF10</strong> at checkout for 10% off eligible orders.</p>
    `,
    coverImage: "/images/women collection.jpeg",
    author: "Rida Optical Team",
    createdAt: "2026-12-22",
  },
];

export function slugifyBlogTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function loadBlogs(): BlogPost[] {
  if (typeof window === "undefined") return DEFAULT_BLOGS;
  try {
    const raw = window.localStorage.getItem(BLOGS_STORAGE_KEY);
    if (!raw) return DEFAULT_BLOGS;
    const parsed = JSON.parse(raw) as BlogPost[];
    return Array.isArray(parsed) ? parsed : DEFAULT_BLOGS;
  } catch {
    return DEFAULT_BLOGS;
  }
}

export function saveBlogs(posts: BlogPost[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BLOGS_STORAGE_KEY, JSON.stringify(posts));
}
