"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import "react-quill-new/dist/quill.snow.css";

// Dynamically import react-quill-new with SSR disabled to prevent hydration mismatch ("document is not defined")
// Dynamically import react-quill-new with SSR disabled to prevent hydration mismatch ("document is not defined")
const ReactQuill = dynamic(async () => {
    const { default: RQ } = await import("react-quill-new");
    if (typeof window !== "undefined" && !(window as any).Quill) {
        (window as any).Quill = RQ.Quill;
    }
    const { default: BlotFormatter } = await import("quill-blot-formatter");
    RQ.Quill.register("modules/blotFormatter", BlotFormatter);
    return RQ;
}, { 
    ssr: false, 
    loading: () => (
        <div className="h-64 w-full animate-pulse bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center">
            <span className="text-slate-500 font-medium">Loading Editor...</span>
        </div>
    ) 
});

interface RichEditorProps {
    value?: string;
    onChange?: (val: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

export default function RichEditor({ value, onChange, placeholder, disabled }: RichEditorProps) {
    // Memoize the modules so Quill doesn't re-render/lose focus on every keystroke
    const modules = useMemo(() => {
        // Alignment module for data persistence
        return {
            toolbar: [
                [{ 'header': [1, 2, 3, false] }],
                ['bold', 'italic', 'underline', 'strike'],
                [{ 'color': [] }, { 'background': [] }],
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                [{ 'align': [] }],
                ['code-block', 'link', 'image'],
                ['clean']
            ],
            blotFormatter: {
                // quill-blot-formatter configuration
            }
        };
    }, []);

    return (
        <div className={`rich-editor-wrapper ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
             <style>{`
                /* Override Quill snow theme to match our Dark UI */
                .rich-editor-wrapper .ql-toolbar {
                    background-color: #161E2E;
                    border-color: #334155;
                    border-top-left-radius: 0.5rem;
                    border-top-right-radius: 0.5rem;
                }
                .rich-editor-wrapper .ql-container {
                    background-color: #0B0F1A;
                    border-color: #334155;
                    border-bottom-left-radius: 0.5rem;
                    border-bottom-right-radius: 0.5rem;
                    min-height: 200px;
                    color: #e2e8f0;
                    font-size: 0.875rem;
                }
                .rich-editor-wrapper .ql-editor.ql-blank::before {
                    color: #475569;
                    font-style: normal;
                }
                .rich-editor-wrapper .ql-stroke {
                    stroke: #94a3b8;
                }
                .rich-editor-wrapper .ql-fill {
                    fill: #94a3b8;
                }
                .rich-editor-wrapper .ql-picker {
                    color: #94a3b8;
                }
            `}</style>
            <ReactQuill 
                theme="snow"
                value={value || ''}
                onChange={onChange}
                modules={modules}
                placeholder={placeholder}
                readOnly={disabled}
            />
        </div>
    );
}
