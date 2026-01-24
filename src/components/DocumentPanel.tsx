import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Upload, X, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Document {
  id: string;
  name: string;
  content: string;
}

interface DocumentPanelProps {
  documents: Document[];
  onUploadDocument: (name: string, content: string, fileType?: string) => Promise<any>;
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentPanel = ({ documents, onUploadDocument, isOpen, onClose }: DocumentPanelProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file type
    const allowedTypes = ['text/plain', 'text/markdown', 'application/json'];
    if (!allowedTypes.includes(file.type) && !file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
      toast.error('Please upload a text file (.txt, .md, or .json)');
      return;
    }

    // Check file size (max 100KB for text)
    if (file.size > 100 * 1024) {
      toast.error('File too large. Maximum size is 100KB.');
      return;
    }

    setIsUploading(true);
    try {
      const content = await file.text();
      await onUploadDocument(file.name, content, file.type);
      toast.success(`Uploaded: ${file.name}`);
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Failed to upload file');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: -300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -300 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed left-0 top-0 h-full w-80 glass border-r border-border/50 z-50 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/30">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">Documents</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-secondary transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Upload area */}
          <div className="p-4 border-b border-border/30">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.json,text/plain,text/markdown,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full py-3 px-4 border-2 border-dashed border-border/50 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-colors flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <Upload className="w-4 h-4" />
              <span className="text-sm">
                {isUploading ? 'Uploading...' : 'Upload Document'}
              </span>
            </button>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Supports .txt, .md, .json (max 100KB)
            </p>
          </div>

          {/* Document list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {documents.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No documents uploaded.</p>
                <p className="text-xs mt-1">Upload files for me to reference.</p>
              </div>
            ) : (
              documents.map((doc) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-lg bg-secondary/50 border border-border/30"
                >
                  <div className="flex items-start gap-2">
                    <FileText className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {doc.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {doc.content.substring(0, 100)}...
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
