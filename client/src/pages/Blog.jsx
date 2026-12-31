import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Search, User } from "lucide-react";
import SiteLayout from "../components/site/SiteLayout.jsx";
import { getBlogPosts } from "../services/cmsService.js";
import { formatDate } from "../utils/formatDate.js";

const FALLBACK_POSTS = [
  {
    _id: "post-1",
    title: "5 Common Red Flags in Indian Property Sale Deeds",
    category: "Due Diligence",
    authorName: "PropertyGuard Legal Desk",
    publishedAt: "2026-12-10",
    excerpt:
      "Before paying a token advance, verify owner continuity, plot boundaries, area units, and encumbrance dates carefully.",
    content:
      "Buying property in India involves reviewing multiple historical documents issued by different authorities. The five most common discrepancies buyers encounter include:\n\n1. Owner Name Mismatches between previous Sale Deeds and mutation records.\n2. Area Discrepancies when different documents quote built-up vs plot area.\n3. Survey / Khata / Khasra Changes from unrecorded subdivisions.\n4. Missing Encumbrance Certificate periods.\n5. Registration Date Inconsistencies.\n\nPropertyGuard AI flags these indicators early so you can bring an evidence-cited brief to a qualified property-law advocate.",
  },
  {
    _id: "post-2",
    title: "Understanding Khata, Khasra & Khatian Across Indian States",
    category: "Land Records",
    authorName: "Research Team",
    publishedAt: "2026-12-18",
    excerpt:
      "A clear guide to how state revenue identifiers map to the same parcel of land from Karnataka to West Bengal.",
    content:
      "Indian land records are managed at the state level:\n\n• Khata (Karnataka): Municipal assessment record.\n• Khasra (North India): Plot-level survey number.\n• Khatian / Porcha (West Bengal, Bihar, Odisha): Record of Rights.\n• Survey Number (All India): Unique revenue parcel ID.\n\nPropertyGuard AI supports all of these identifiers flexibly inside every dossier.",
  },
  {
    _id: "post-3",
    title: "Why Preliminary AI Checks Complement Property Lawyers",
    category: "Product News",
    authorName: "Soham Mandal",
    publishedAt: "2026-12-28",
    excerpt:
      "Automated OCR and cross-document checks save hours of reading while advocates focus on legal judgment.",
    content:
      "Automated platforms do not replace advocates—instead, they organize scanned deeds, normalize identifiers, and surface page-level discrepancies immediately so buyers and law firms walk into consultations fully prepared.",
  },
];

const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getBlogPosts(category)
      .then((data) => {
        if (data?.length > 0) setPosts(data);
        else {
          setPosts(
            category === "All"
              ? FALLBACK_POSTS
              : FALLBACK_POSTS.filter((p) => p.category === category)
          );
        }
      })
      .catch(() => {
        setPosts(
          category === "All"
            ? FALLBACK_POSTS
            : FALLBACK_POSTS.filter((p) => p.category === category)
        );
      })
      .finally(() => setLoading(false));
  }, [category]);

  const categories = [
    "All",
    "Due Diligence",
    "Land Records",
    "Product News",
    "Insights",
  ];
  const filtered = posts.filter((p) =>
    `${p.title} ${p.excerpt}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Blog & Insights
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
            Legal-tech guides,{" "}
            <span className="text-[#438D93]">and updates.</span>
          </h1>
          <p className="mt-4 text-base text-[#525252]">
            Articles on Indian property documentation, land records, and
            PropertyGuard AI product news.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {selectedPost ? (
          <article className="mx-auto max-w-3xl rounded-3xl border border-[#E6DFD5] bg-white p-7 sm:p-10">
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#438D93] hover:underline"
            >
              <ArrowLeft size={14} />
              <span>Back to all articles</span>
            </button>

            <span className="rounded-full bg-[#EAF4F4] px-3 py-1 text-[11px] font-semibold text-[#438D93]">
              {selectedPost.category}
            </span>
            <h2 className="mt-3 text-2xl font-bold text-[#111111] sm:text-3xl">
              {selectedPost.title}
            </h2>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#666666]">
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
                className="mt-6 max-h-80 w-full rounded-2xl object-cover"
              />
            )}

            <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-[#444444]">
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
                    className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                      category === cat
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E6DFD5] bg-white text-[#444444] hover:border-[#111111]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888888]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles..."
                  className="min-h-[40px] w-full rounded-full border border-[#D8D0C5] bg-white pl-9 pr-4 text-xs focus:border-[#438D93] focus:outline-none"
                />
              </div>
            </div>

            {loading ? (
              <div className="rounded-3xl border border-[#E6DFD5] bg-white p-10 text-center text-sm text-[#666666]">
                Loading articles...
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {filtered.map((post) => (
                  <div
                    key={post._id}
                    className="flex flex-col rounded-3xl border border-[#E6DFD5] bg-white p-7"
                  >
                    {post.coverImageUrl && (
                      <img
                        src={post.coverImageUrl}
                        alt={post.title}
                        className="mb-4 h-40 w-full rounded-2xl object-cover"
                      />
                    )}
                    <span className="w-fit rounded-full bg-[#EAF4F4] px-3 py-1 text-[11px] font-semibold text-[#438D93]">
                      {post.category}
                    </span>
                    <h2 className="mt-4 text-lg font-bold text-[#111111]">
                      {post.title}
                    </h2>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#555555]">
                      {post.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#F0EAE2] pt-4">
                      <span className="text-[11px] text-[#777777]">
                        {formatDate(post.publishedAt || post.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="text-xs font-semibold text-[#438D93] hover:underline"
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
