import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Search, User } from "lucide-react";
import SiteLayout from "../components/site/SiteLayout.jsx";
import { getBlogPosts } from "../services/cmsService.js";
import { formatDate } from "../utils/formatDate.js";
import { PageLoader } from "../components/common/Loader.jsx";

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getBlogPosts(category)
      .then((data) => setPosts(data || []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [category]);

  const categories = ["All", "Due Diligence", "Land Records", "Product News", "Insights"];
  const filtered = posts.filter((p) =>
    `${p.title} ${p.excerpt}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SiteLayout>
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            Blog & Insights
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Legal-Tech Guides, Land Record Updates & News
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#CBD5E1]">
            Practical articles explaining property documentation, due diligence
            best practices, and PropertyGuard AI announcements.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {selectedPost ? (
          <article className="mx-auto max-w-3xl rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-10">
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
            >
              <ArrowLeft size={14} />
              <span>Back to all articles</span>
            </button>

            <span className="rounded bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A]">
              {selectedPost.category}
            </span>
            <h2 className="mt-3 text-2xl font-bold text-[#0B1E3B] sm:text-3xl">
              {selectedPost.title}
            </h2>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <User size={13} />
                {selectedPost.authorName}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={13} />
                {formatDate(selectedPost.publishedAt || selectedPost.createdAt)}
              </span>
            </div>

            {selectedPost.coverImageUrl && (
              <img
                src={selectedPost.coverImageUrl}
                alt={selectedPost.title}
                className="mt-6 max-h-80 w-full rounded-lg object-cover"
              />
            )}

            <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
              {selectedPost.content}
            </div>
          </article>
        ) : (
          <>
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                      category === cat
                        ? "border-[#0B1E3B] bg-[#0B1E3B] text-white"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles..."
                  className="min-h-[38px] w-full rounded-md border border-[#D1D5DB] bg-white pl-9 pr-3 text-xs focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            {loading ? (
              <PageLoader label="Loading articles..." />
            ) : filtered.length === 0 ? (
              <p className="rounded-lg border border-[#E2E8F0] bg-white py-12 text-center text-sm text-[#64748B]">
                No articles found matching your filter.
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {filtered.map((post) => (
                  <div
                    key={post._id}
                    className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 transition-shadow hover:shadow-md"
                  >
                    {post.coverImageUrl && (
                      <img
                        src={post.coverImageUrl}
                        alt={post.title}
                        className="mb-4 h-40 w-full rounded-lg object-cover"
                      />
                    )}
                    <span className="w-fit rounded bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A8A]">
                      {post.category}
                    </span>
                    <h2 className="mt-3 text-base font-bold text-[#0B1E3B]">
                      {post.title}
                    </h2>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#475569]">
                      {post.excerpt}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                      <span className="text-[11px] text-[#64748B]">
                        {formatDate(post.publishedAt || post.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="text-xs font-semibold text-[#0F766E] hover:underline"
                      >
                        Read Article →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </SiteLayout>
  );
};

export default Blog;
