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
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <div>
        <Link
          to="/properties"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#444444] transition-colors hover:border-[#111111] hover:text-[#111111]"
        >
          <ArrowLeft size={13} strokeWidth={1.8} />
          <span>Back to Properties</span>
        </Link>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
          Create Property <span className="text-[#438D93]">Dossier.</span>
        </h2>
        <p className="mt-1.5 text-sm text-[#555555]">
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
