import { Download } from "lucide-react";

const APK_URL =
  import.meta.env.VITE_APP_APK_URL || "/downloads/propertyguard-ai.apk";

const isExternal = /^https?:\/\//i.test(APK_URL);

const InstallAppButton = ({ className = "", label = "Install App" }) => {
  return (
    <a
      href={APK_URL}
      {...(isExternal
        ? { target: "_blank", rel: "noopener noreferrer" }
        : { download: "PropertyGuard-AI.apk" })}
      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#D8D0C5] bg-white px-4 text-[13px] font-medium text-[#111111] transition-colors hover:border-[#111111] ${className}`}
      title="Download PropertyGuard AI Android APK"
    >
      <Download size={14} strokeWidth={1.9} className="text-[#438D93]" />
      <span>{label}</span>
    </a>
  );
};

export default InstallAppButton;
