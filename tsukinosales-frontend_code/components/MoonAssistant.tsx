'use client';

import { useState } from "react";
import { BRANDING_URLS } from "@/services/apiUrl";
import TntMark from "@/components/TntMark";
import "./moonAssistant.css";

export default function MoonAssistant() {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    return (
        <aside className="tnt-assistant" aria-label="Note from Tsuki">
            <div className="tnt-assistant-bubble">
                <p className="tnt-assistant-word">
                    <strong>
                        tsuki no tsales <TntMark />
                    </strong>
                </p>
                <p className="tnt-assistant-def">
                    Rough year. So I put all the bad stuff into used objects and listed them
                    here. Take whatever you want off my hands before January.
                </p>
                <div className="tnt-assistant-actions">
                    <button
                        type="button"
                        className="tnt-bevel-btn"
                        onClick={() => setDismissed(true)}
                    >
                        Ok ty
                    </button>
                </div>
            </div>
            <img
                src={BRANDING_URLS.tsuki}
                alt="Tsuki"
                className="tnt-assistant-tsuki-img"
            />
        </aside>
    );
}
