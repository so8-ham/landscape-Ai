import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { createProperty } from "../services/propertyService.js";
import {
  extractErrorMessage,
  extractFieldErrors,
} from "../utils/formatDate.js";
import PropertyForm from "../components/property/PropertyForm.jsx";

const AddProperty = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleCreate = async (payload) => {
    setLoading(true);
    setError("");
    setFieldErrors({});
    try {
      const property = await createProperty(payload);
      navigate(`/properties/${property._id}`);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to create property."));
      setFieldErrors(extractFieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Link
          to="/properties"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft size={14} strokeWidth={1.6} />
          <span>Back to Properties</span>
        </Link>
        <h2 className="mt-2 text-xl font-bold text-[#0F172A]">
          Create Property Dossier
        </h2>
        <p className="mt-0.5 text-sm text-[#475569]">
          Add property reference details before uploading legal and revenue
          documents.
        </p>
      </div>

      <PropertyForm
        onSubmit={handleCreate}
        submitLabel="Create Dossier"
        loading={loading}
        error={error}
        fieldErrors={fieldErrors}
        onCancel={() => navigate("/properties")}
      />
    </div>
  );
};

export default AddProperty;
