import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  LayoutGrid,
  List,
  Plus,
  Search,
} from "lucide-react";
import { getProperties } from "../services/propertyService.js";
import {
  extractErrorMessage,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
} from "../utils/formatDate.js";
import PropertyCard from "../components/property/PropertyCard.jsx";
import RecentProperties from "../components/dashboard/RecentProperties.jsx";
import { PageLoader } from "../components/common/Loader.jsx";

const Properties = () => {
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    search: "",
    state: "",
    district: "",
    propertyType: "",
    status: "",
    page: 1,
  });

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getProperties({ ...filters, limit: 12 });
      setProperties(data.properties || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to fetch properties."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleFilterChange = (key, val) => {
    setFilters((prev) => ({ ...prev, [key]: val, page: 1 }));
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      state: "",
      district: "",
      propertyType: "",
      status: "",
      page: 1,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">Properties</h2>
          <p className="text-sm text-[#475569]">
            {pagination.total} dossier(s) in your workspace
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-[#E5E7EB] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded px-2.5 py-1.5 text-xs ${
                viewMode === "grid"
                  ? "bg-[#F1F5F9] font-medium text-[#0F172A]"
                  : "text-[#64748B]"
              }`}
            >
              <LayoutGrid size={15} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={`rounded px-2.5 py-1.5 text-xs ${
                viewMode === "table"
                  ? "bg-[#F1F5F9] font-medium text-[#0F172A]"
                  : "text-[#64748B]"
              }`}
            >
              <List size={15} strokeWidth={1.6} />
            </button>
          </div>

          <Link
            to="/properties/new"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
          >
            <Plus size={16} strokeWidth={1.75} />
            <span>Add Property</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search
            size={15}
            strokeWidth={1.6}
            className="pointer-events-none absolute left-3 top-3 text-[#94A3B8]"
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            placeholder="Search name, survey no, owner..."
            className="min-h-[38px] w-full rounded-md border border-[#D1D5DB] py-1.5 pl-9 pr-3 text-sm focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <input
          type="text"
          value={filters.state}
          onChange={(e) => handleFilterChange("state", e.target.value)}
          placeholder="State"
          className="min-h-[38px] rounded-md border border-[#D1D5DB] px-3 py-1.5 text-sm focus:border-[#0F766E] focus:outline-none"
        />

        <input
          type="text"
          value={filters.district}
          onChange={(e) => handleFilterChange("district", e.target.value)}
          placeholder="District"
          className="min-h-[38px] rounded-md border border-[#D1D5DB] px-3 py-1.5 text-sm focus:border-[#0F766E] focus:outline-none"
        />

        <select
          value={filters.propertyType}
          onChange={(e) => handleFilterChange("propertyType", e.target.value)}
          className="min-h-[38px] rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm focus:border-[#0F766E] focus:outline-none"
        >
          <option value="">All Types</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className="min-h-[38px] flex-1 rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-sm focus:border-[#0F766E] focus:outline-none"
          >
            <option value="">All Statuses</option>
            {PROPERTY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          {(filters.search ||
            filters.state ||
            filters.district ||
            filters.propertyType ||
            filters.status) && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-md border border-[#E5E7EB] px-2.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {loading ? (
        <PageLoader label="Loading properties..." />
      ) : properties.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-12 text-center">
          <Building2
            size={24}
            strokeWidth={1.5}
            className="mx-auto text-[#94A3B8]"
          />
          <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
            No matching properties found
          </h3>
          <p className="mt-1 text-xs text-[#64748B]">
            Try adjusting your filters or create a new property dossier.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <RecentProperties properties={properties} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {properties.map((prop) => (
            <PropertyCard key={prop._id} property={prop} />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs text-[#475569]">
          <span className="tabular-nums">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
              }
              className="rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 font-medium hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
              }
              className="rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 font-medium hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Properties;
