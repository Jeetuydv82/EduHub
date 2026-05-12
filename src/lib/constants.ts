export const siteConfig = {
  name: "EduHub",
  description:
    "Your gateway to educational content, study programs, jobs, and opportunities. Discover knowledge that shapes your future.",
  url: process.env.NEXTAUTH_URL || "http://localhost:3000",
  ogImage: "/og-default.png",
  links: {
    twitter: "https://twitter.com/eduhub",
    github: "https://github.com/eduhub",
  },
} as const;

export const navItems = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "Jobs", href: "/jobs" },
  { label: "Programs", href: "/programs" },
  { label: "Opportunities", href: "/opportunities" },
] as const;

export const userNavItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Favorites", href: "/favorites" },
  { label: "Pins", href: "/pins" },
  { label: "Community", href: "/community" },
  { label: "Profile", href: "/profile" },
] as const;

export const adminNavItems = [
  { label: "Overview", href: "/admin", icon: "BarChart3" },
  { label: "Posts", href: "/admin/posts", icon: "FileText" },
  { label: "Jobs", href: "/admin/jobs", icon: "Briefcase" },
  { label: "Programs", href: "/admin/programs", icon: "GraduationCap" },
  { label: "Opportunities", href: "/admin/opportunities", icon: "Sparkles" },
  { label: "Categories", href: "/admin/categories", icon: "FolderOpen" },
  { label: "Users", href: "/admin/users", icon: "Users" },
] as const;

export const defaultCategories = [
  {
    name: "Technology",
    slug: "technology",
    description: "Latest in tech, programming, and digital innovation",
    color: "#083D77",
    icon: "Monitor",
  },
  {
    name: "Education",
    slug: "education",
    description: "Learning methodologies, study tips, and academic resources",
    color: "#2E86AB",
    icon: "BookOpen",
  },
  {
    name: "Career",
    slug: "career",
    description: "Career development, job hunting, and professional growth",
    color: "#A23B72",
    icon: "Briefcase",
  },
  {
    name: "Science",
    slug: "science",
    description: "Research, discoveries, and scientific breakthroughs",
    color: "#F18F01",
    icon: "Atom",
  },
  {
    name: "Business",
    slug: "business",
    description: "Entrepreneurship, management, and finance",
    color: "#C73E1D",
    icon: "TrendingUp",
  },
  {
    name: "Arts & Humanities",
    slug: "arts-humanities",
    description: "Literature, philosophy, history, and creative arts",
    color: "#6B4E71",
    icon: "Palette",
  },
] as const;

export const POSTS_PER_PAGE = 12;
export const ADMIN_POSTS_PER_PAGE = 20;
