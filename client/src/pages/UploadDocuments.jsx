import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getPropertyById } from "../services/propertyService.js";
import { getPropertyDocuments } from "../services/documentService.js";
import { extractErrorMessage } from "../utils/formatDate.js";
import DocumentUpload from "../components/documents/DocumentUpload.jsx";
import DocumentList from "../components/documents/DocumentList.jsx";
import { PageLoader } from "../components/common/Loader.jsx";

const UploadDocuments = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [propRes, docRes] = await Promise.all([
        getPropertyById(id),
        getPropertyDocuments(id),
      ]);
      setProperty(propRes.property);
      setDocuments(docRes.documents || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load property documents."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <PageLoader label="Loading document workspace..." />;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={`/properties/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft size={14} strokeWidth={1.6} />
          <span>Back to {property?.propertyName || "Property Dossier"}</span>
        </Link>
        <h2 className="mt-2 text-xl font-bold text-[#0F172A]">
          Upload & Extract Property Documents
        </h2>
        <p className="mt-0.5 text-sm text-[#475569]">
          {property
            ? `${property.propertyName} — ${property.district}, ${property.state}`
            : ""}
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      <DocumentUpload propertyId={id} onUploaded={loadData} />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Uploaded Records ({documents.length})
        </h3>
        <DocumentList documents={documents} onRefresh={loadData} />
      </div>
    </div>
  );
};

export default UploadDocuments;
