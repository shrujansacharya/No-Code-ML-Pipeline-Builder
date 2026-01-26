import { useState, useCallback, useEffect } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Table, Trash2, Sparkles } from 'lucide-react';
import type { Pipeline, ColumnInfo } from '../../types/pipeline';
import DatasetChatbot from '../DatasetChatbot';

interface DatasetUploadProps {
  pipeline: Pipeline;
  onUploadComplete: (data: {
    dataset_name: string;
    dataset_rows: number;
    dataset_columns: number;
    column_info: ColumnInfo[];
    dataset_preview: any[];
    dataset_json: string;
    ai_insights?: any; // Using any for simplicity here to match Pipeline type
  }) => void;
  onDelete: () => void;
  onNext: () => void;
  showTargetSelector: boolean;
}

export default function DatasetUpload({ pipeline, onUploadComplete, onDelete, onNext, showTargetSelector }: DatasetUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedData, setUploadedData] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Chatbot State
  const [showChatbot, setShowChatbot] = useState(false);
  const [triggerSummary, setTriggerSummary] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  }, []);

  const handleFileUpload = async (file: File) => {
    setError(null);
    setIsUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/upload-dataset`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload file');
      }

      setUploadedData(data); // Stores { dataset: "...", ... }
      onUploadComplete({
        dataset_name: file.name,
        dataset_rows: data.rows,
        dataset_columns: data.columns,
        column_info: data.column_info,
        dataset_preview: data.preview,
        dataset_json: data.dataset,
        ai_insights: data.ai_insights
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  // NEW FUNCTION: Clears local state and calls parent delete handler
  const handleDeleteClick = () => {
    setUploadedData(null); // Clear local uploadedData state
    onDelete();           // Call parent handler to clear pipeline state
    setShowChatbot(false);
  };

  const handleOpenSummary = () => {
    setTriggerSummary(true);
    setShowChatbot(true);
  };

  // CHECK LOGIC: This ensures both pipeline state and local state are clear
  // If pipeline.dataset_name is undefined AND uploadedData is null, then hasData is false.
  const hasData = !!pipeline.dataset_name || !!uploadedData;

  return (
    <div className="space-y-6">
      <div className={`animate-slide-up ${isLoaded ? '' : 'opacity-0'}`}>
        <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Upload Your Dataset</h2>
        <p className="text-gray-300 drop-shadow-sm">
          Start by uploading a CSV or Excel file containing your data
        </p>
      </div>

      {!hasData ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`group backdrop-blur-xl border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 relative overflow-hidden ${isDragging
            ? 'border-cyan-400/50 bg-white/10 hover:bg-white/15'
            : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10'
            } hover:shadow-glow hover:-translate-y-1 animate-slide-up delay-100`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 to-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
          <div className="relative flex flex-col items-center gap-4 z-10">
            <div className="relative w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20 group-hover:border-cyan-400/30 transition-colors">
              <Upload className="w-8 h-8 text-cyan-300 group-hover:text-cyan-200 transition-colors" />
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div>
              <p className="text-lg font-semibold text-white mb-1 drop-shadow-sm">
                {isDragging ? 'Drop your file here' : 'Drag and drop your file here'}
              </p>
              <p className="text-sm text-gray-300 drop-shadow-sm">or</p>
            </div>
            <label className="cursor-pointer group/upload-btn">
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
                disabled={isUploading}
              />
              <span className="relative inline-block px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-lg transition-all duration-300 shadow-lg hover:shadow-glow transform hover:scale-105 active:scale-95 overflow-hidden">
                {isUploading ? 'Uploading...' : 'Browse Files'}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-40 group-hover/upload-btn:translate-x-40 transition-transform duration-700 opacity-0 group-hover/upload-btn:opacity-100"></div>
              </span>
            </label>
            <p className="text-xs text-gray-400 drop-shadow-sm">Supports CSV and Excel files</p>
          </div>
        </div>
      ) : (
        <div className="group backdrop-blur-xl bg-white/8 border border-green-400/30 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:border-green-400/50 animate-slide-up delay-200">
          <div className="flex items-start gap-4">
            <div className="relative w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-glow">
              <CheckCircle className="w-6 h-6 text-white" />
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold text-white drop-shadow-sm">
                  Dataset uploaded successfully!
                </h3>
                <button
                  onClick={handleDeleteClick} // Use the new local handler
                  className="group/delete flex items-center gap-2 px-3 py-1.5 bg-red-900/20 hover:bg-red-900/30 text-red-300 rounded-lg transition-all duration-200 border border-red-400/20 hover:border-red-400/30 hover:scale-105 active:scale-95"
                  title="Delete dataset"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm">Delete</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-400/20 to-transparent -skew-x-12 transform -translate-x-40 group-hover/delete:translate-x-40 transition-transform duration-700 opacity-0 group-hover/delete:opacity-100 blur-sm"></div>
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-green-300 drop-shadow-sm">
                  <FileText className="w-4 h-4" />
                  <span className="font-medium">{pipeline.dataset_name}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div className="backdrop-blur-sm bg-white/5 border border-white/15 rounded-lg p-3">
                    <div className="text-2xl font-bold text-cyan-300 drop-shadow-sm">
                      {pipeline.dataset_rows?.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-300">Rows</div>
                  </div>
                  <div className="backdrop-blur-sm bg-white/5 border border-white/15 rounded-lg p-3">
                    <div className="text-2xl font-bold text-cyan-300 drop-shadow-sm">
                      {pipeline.dataset_columns}
                    </div>
                    <div className="text-xs text-gray-300">Columns</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="backdrop-blur-sm bg-red-900/20 border border-red-400/20 rounded-xl p-4 flex items-start gap-3 animate-slide-up delay-300">
          <AlertCircle className="w-5 h-5 text-red-300 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-red-200 mb-1 drop-shadow-sm">Upload Error</h4>
            <p className="text-sm text-red-300 drop-shadow-sm">{error}</p>
          </div>
        </div>
      )}

      {hasData && pipeline.column_info.length > 0 && (
        <div className="backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 animate-slide-up delay-400">
          <div className="flex items-center gap-2 mb-4">
            <Table className="w-5 h-5 text-cyan-300" />
            <h3 className="text-lg font-semibold text-white drop-shadow-sm">Dataset Preview</h3>
          </div>

          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-200 mb-2 drop-shadow-sm">Columns</h4>
            <div className="flex flex-wrap gap-2">
              {pipeline.column_info.map((col) => (
                <div
                  key={col.name}
                  className={`group px-3 py-1.5 rounded-lg text-sm font-medium backdrop-blur-sm border border-white/10 transition-all duration-200 hover:scale-105 hover:shadow-glow ${col.type === 'numeric'
                    ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 text-cyan-300'
                    : 'bg-gradient-to-r from-purple-500/10 to-indigo-500/10 text-purple-300'
                    }`}
                >
                  {col.name}
                  <span className="ml-1 text-xs opacity-75">({col.type})</span>
                </div>
              ))}
            </div>
          </div>

          {pipeline.dataset_preview.length > 0 && (
            <div className="overflow-x-auto">
              <h4 className="text-sm font-semibold text-gray-200 mb-2 drop-shadow-sm">First 5 Rows</h4>
              <div className="backdrop-blur-sm bg-white/5 border border-white/15 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-white/10">
                    <tr>
                      {Object.keys(pipeline.dataset_preview[0]).map((key) => (
                        <th
                          key={key}
                          className="px-4 py-2 text-left font-semibold text-gray-300 border-b border-white/10"
                        >
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pipeline.dataset_preview.map((row, i) => (
                      <tr key={i} className="border-b border-white/5">
                        {Object.values(row).map((val: any, j) => (
                          <td key={j} className="px-4 py-2 text-gray-200">
                            {val?.toString() || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {hasData && !showTargetSelector && (
        <div className="group backdrop-blur-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-400/20 rounded-xl p-4 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-gradient-to-r hover:from-cyan-600/15 hover:to-blue-600/15 animate-slide-up delay-500">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-cyan-200 drop-shadow-sm">
              <strong>Ready to continue!</strong> Review your dataset, ask the chatbot for insights, or proceed to select your target.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleOpenSummary}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-cyan-300 font-medium rounded-lg transition-all duration-300 border border-white/10 hover:border-white/30"
              >
                <Sparkles className="w-4 h-4" />
                <span>Summary about the Data Set</span>
              </button>

              <button
                onClick={onNext}
                className="group/btn relative flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium rounded-lg transition-all duration-300 shadow-lg hover:shadow-glow transform hover:scale-105 active:scale-95 overflow-hidden"
              >
                <span>Next</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-40 group-hover/btn:translate-x-40 transition-transform duration-700 opacity-0 group-hover/btn:opacity-100"></div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chatbot Instance */}
      {uploadedData && (
        <DatasetChatbot
          datasetName={pipeline.dataset_name || "Uploaded Dataset"}
          datasetJson={uploadedData.dataset}
          isOpen={showChatbot}
          onClose={() => setShowChatbot(false)}
          triggerInitialSummary={triggerSummary}
        />
      )}
    </div>
  );
}