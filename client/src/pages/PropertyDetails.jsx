import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit3,
  FileUp,
  Play,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteProperty,
  getPropertyById,
  updateProperty,
} from "../services/propertyService.js";
import { getPropertyDocuments } from "../services/documentService.js";
import {
  analyzeProperty,
  getPropertyAnalyses,
} from "../services/analysisService.js";
import {
  extractErrorMessage,
  extractFieldErrors,
  formatDateTime,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../utils/formatDate.js";
import DocumentList from "../components/documents/DocumentList.jsx";
import DocumentUpload from "../components/documents/DocumentUpload.jsx";
import PropertyForm from "../components/property/PropertyForm.jsx";
import { InlineSpinner, PageLoader } from "../components/common/Loader.jsx";

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [activeTab, setActiveTab] = useState("documents");

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [editFieldErrors, setEditFieldErrors] = useState({});

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDossier = useCallback(async () => {
    try {
      const [propData, docData, analysisData] = await Promise.all([
        getPropertyById(id),
        getPropertyDocuments(id),
        getPropertyAnalyses(id),
      ]);
      setProperty(propData.property);
      const docs = docData.documents || [];
      setDocuments(docs);
      setSelectedDocIds((prev) =>
        prev.length > 0 ? prev : docs.map((d) => d._id)
      );
      setAnalyses(analysisData.analyses || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load property dossier."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDossier();
  }, [loadDossier]);

  const toggleDocSelection = (docId) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId)
        ? prev.filter((item) => item !== docId)
        : [...prev, docId]
    );
  };

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setError("");
    try {
      const docIdsToUse =
        selectedDocIds.length > 0 ? selectedDocIds : documents.map((d) => d._id);
      const res = await analyzeProperty(id, docIdsToUse);
      navigate(`/analyses/${res.analysis._id}`);
    } catch (err) {
      setError(extractErrorMessage(err, "Property analysis failed."));
      await loadDossier();
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpdateProperty = async (payload) => {
    setEditSaving(true);
    setEditError("");
    setEditFieldErrors({});
    try {
      const updated = await updateProperty(id, payload);
      setProperty(updated);
      setEditModalOpen(false);
    } catch (err) {
      setEditError(extractErrorMessage(err, "Failed to update property."));
      setEditFieldErrors(extractFieldErrors(err));
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeleteProperty = async (force = false) => {
    setDeleting(true);
    setError("");
    try {
      const res = await deleteProperty(id, { force });
      setDeleteModalOpen(false);
      if (res.data?.archived) {
        await loadDossier();
      } else {
        navigate("/properties");
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Delete action failed."));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading property dossier..." />;

  if (!property) {
    return (
      <div className="rounded-lg border border-[#FECACA] bg-white p-6 text-sm text-[#DC2626]">
        {error || "Property not found."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
        <Link
          to="/properties"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft size={14} strokeWidth={1.6} />
          <span>Back to Properties</span>
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#0F172A]">
                {property.propertyName}
              </h2>
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                  property.status
                )}`}
              >
                {property.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#475569]">
              {property.propertyType}
              {property.ownershipType ? ` • ${property.ownershipType}` : ""} —{" "}
              {[property.city, property.district, property.state]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
            >
              <Edit3 size={14} strokeWidth={1.5} />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:border-[#FECACA] hover:bg-[#FEF2F2]"
            >
              <Trash2 size={14} strokeWidth={1.5} />
              <span>Archive / Delete</span>
            </button>

            <Link
              to={`/properties/${id}/upload`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              <FileUp size={14} strokeWidth={1.6} />
              <span>Upload Documents</span>
            </Link>

            <button
              type="button"
              disabled={analyzing || documents.length === 0}
              onClick={handleRunAnalysis}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#115E59] disabled:opacity-50"
            >
              {analyzing ? (
                <InlineSpinner size={14} />
              ) : (
                <Play size={14} strokeWidth={1.75} />
              )}
              <span>
                {analyzing
                  ? "Running OCR, Comparison & Scoring..."
                  : "Run Due Diligence Analysis"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-[#E5E7EB]">
        <nav className="flex gap-6">
          {[
            { key: "documents", label: `Documents (${documents.length})` },
            { key: "analyses", label: `Analyses (${analyses.length})` },
            { key: "overview", label: "Property Metadata" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "border-[#0F766E] text-[#0F766E]"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === "documents" && (
        <div className="space-y-5">
          <DocumentUpload propertyId={id} onUploaded={loadDossier} />
          <DocumentList
            documents={documents}
            onRefresh={loadDossier}
            selectedDocIds={selectedDocIds}
            onToggleSelect={toggleDocSelection}
          />
        </div>
      )}

      {activeTab === "analyses" && (
        <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
          {analyses.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#64748B]">
              No analyses run yet. Upload documents and click{" "}
              <strong>Run Due Diligence Analysis</strong>.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-xs">
                <thead className="bg-[#F8FAFC] font-medium text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">Analysis #</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Risk Score</th>
                    <th className="px-4 py-3">Findings</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {analyses.map((a) => (
                    <tr key={a._id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-mono-id font-medium text-[#0F172A]">
                        {a.analysisNumber}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                            a.analysisStatus
                          )}`}
                        >
                          {a.analysisStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {a.riskScore !== null && a.riskScore !== undefined ? (
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${getRiskBadgeClasses(
                              a.riskLevel
                            )}`}
                          >
                            {a.riskScore}/100 {a.riskLevel}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#334155]">
                        {a.totalFindings || 0} indicator(s)
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#64748B]">
                        {formatDateTime(a.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-3">
                          <Link
                            to={`/analyses/${a._id}`}
                            className="font-medium text-[#0F766E] hover:underline"
                          >
                            View Audit
                          </Link>
                          {a.analysisStatus === "COMPLETED" && (
                            <Link
                              to={`/reports/${a._id}`}
                              className="font-medium text-[#334155] hover:underline"
                            >
                              Report
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "overview" && (
        <div className="grid gap-4 rounded-lg border border-[#E5E7EB] bg-white p-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Full Address", property.fullAddress],
            ["Locality / City", [property.locality, property.city].filter(Boolean).join(", ") || "—"],
            ["District / State", `${property.district}, ${property.state}`],
            ["PIN Code", property.pincode || "—"],
            ["Supplied Owner", property.currentOwnerName || "—"],
            [
              "Area",
              property.area
                ? `${property.area} ${property.areaUnit || ""}`
                : "—",
            ],
            ["Survey Number", property.surveyNumber || "—"],
            ["Plot Number", property.plotNumber || "—"],
            ["Khata Number", property.khataNumber || "—"],
            ["Khasra Number", property.khasraNumber || "—"],
            ["Khatian Number", property.khatianNumber || "—"],
            ["Notes", property.description || "—"],
          ].map(([label, val]) => (
            <div key={label} className="border-b border-[#F1F5F9] pb-3">
              <span className="block text-xs text-[#64748B]">{label}</span>
              <span className="mt-0.5 block font-medium text-[#0F172A]">
                {val}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#E5E7EB] bg-[#F7F7F5] p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#0F172A]">
                Edit Property Details
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded p-1 text-[#64748B] hover:bg-[#E2E8F0]"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <PropertyForm
              initialValues={property}
              onSubmit={handleUpdateProperty}
              submitLabel="Save Changes"
              loading={editSaving}
              error={editError}
              fieldErrors={editFieldErrors}
              onCancel={() => setEditModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Archive / Delete Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Archive or Permanently Delete Property
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              Properties with uploaded documents or analyses are safely{" "}
              <strong>archived</strong> by default. Choose permanent deletion to
              remove all linked documents, extractions, and analysis history.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="rounded-md border border-[#D1D5DB] px-3.5 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => handleDeleteProperty(false)}
                className="rounded-md border border-[#0F766E] bg-[#F0FDFA] px-3.5 py-2 text-xs font-medium text-[#0F766E] hover:bg-[#CCFBF1]"
              >
                Archive Safely
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => handleDeleteProperty(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#DC2626] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#B91C1C]"
              >
                {deleting && <InlineSpinner size={13} />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetails;
