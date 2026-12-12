import { BRANDING_URLS } from "@/services/apiUrl";

export default function TntMark({ className = "" }: { className?: string }) {
    return (
        <img
            src={BRANDING_URLS.tnt}
            alt="(TᴖT)"
            className={`tnt-inline-mark ${className}`.trim()}
        />
    );
}
