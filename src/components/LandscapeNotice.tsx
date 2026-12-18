import { useEffect, useState } from "react";
import { Icon } from "./Icon";

function isNarrowLandscape(): boolean {
  return typeof window.matchMedia === "function"
    && window.matchMedia("(orientation: landscape)").matches
    && window.innerWidth < 960;
}

export function LandscapeNotice() {
  const [showNotice, setShowNotice] = useState(isNarrowLandscape);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(orientation: landscape)");
    const update = () => setShowNotice(query.matches && window.innerWidth < 960);
    query.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!showNotice) return null;

  return (
    <div className="landscape-notice" role="status">
      <Icon name="rotate" size={52} className="landscape-mark" />
      <p className="eyebrow">หมุนจออีกนิด</p>
      <h2>กลับมาแนวตั้งกันเถอะ</h2>
      <p>1Z ออกแบบมาให้เล่นด้วยกันบนหน้าจอแนวตั้ง</p>
    </div>
  );
}
