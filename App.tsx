import React, { useState, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { processImage } from './services/geminiService';
import { formatGPSDate, getCurrentDateString, getCurrentTimeString } from './utils/dateFormatter';
import { Calendar, Clock, Download, RefreshCw, AlertCircle, MapPin, ArrowRight, Wand2, PlusSquare, Edit, Map } from 'lucide-react';
import { ProcessingMode } from './types';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Form State
  const [mode, setMode] = useState<ProcessingMode>('edit');
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [timezone, setTimezone] = useState<string>('GMT +07:00'); // Default to WIB
  const [address, setAddress] = useState<string>('');
  const [generatedString, setGeneratedString] = useState<string>('');
  
  // Processing State
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize defaults
    setDate(getCurrentDateString());
    setTime(getCurrentTimeString());
  }, []);

  useEffect(() => {
    // Update the preview string whenever inputs change
    setGeneratedString(formatGPSDate(date, time, timezone));
  }, [date, time, timezone]);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    setResultImage(null);
    setError(null);
  };

  const handleProcess = async () => {
    if (!file || !generatedString) return;

    if (mode === 'create' && !address.trim()) {
        setError("Please enter a location/address for the new overlay.");
        return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const result = await processImage(file, {
          dateString: generatedString,
          mode: mode,
          address: mode === 'create' ? address : undefined
      });
      setResultImage(result);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResultImage(null);
    setError(null);
    setAddress('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <MapPin className="w-5 h-5" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-white">GPS Cam<span className="text-blue-500">Editor</span></h1>
          </div>
          <div className="text-xs font-medium text-slate-400 bg-slate-800 px-3 py-1 rounded-full">
            Powered by Gemini AI
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Intro / Empty State */}
        {!file && (
          <div className="max-w-2xl mx-auto mt-10">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-3">GPS Map Photo Tool</h2>
              <p className="text-slate-400">Edit existing timestamps or add a new GPS Map overlay to any photo using AI.</p>
            </div>
            <ImageUploader onFileSelect={handleFileSelect} />
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-400">
               <div className="bg-slate-900 p-4 rounded-lg shadow-sm border border-slate-800 flex flex-col items-center text-center">
                  <span className="font-semibold text-white mb-1">1. Upload</span>
                  Select any photo (with or without map).
               </div>
               <div className="bg-slate-900 p-4 rounded-lg shadow-sm border border-slate-800 flex flex-col items-center text-center">
                  <span className="font-semibold text-white mb-1">2. Configure</span>
                  Choose to Edit existing date or Create new overlay.
               </div>
               <div className="bg-slate-900 p-4 rounded-lg shadow-sm border border-slate-800 flex flex-col items-center text-center">
                  <span className="font-semibold text-white mb-1">3. Generate</span>
                  AI processes the image instantly.
               </div>
            </div>
          </div>
        )}

        {/* Editor View */}
        {file && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Controls */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-hidden">
                <div className="p-4 bg-slate-800/50 border-b border-slate-800 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-200">Configuration</h3>
                  <button onClick={handleReset} className="text-xs text-red-400 hover:text-red-300 font-medium">
                    Reset
                  </button>
                </div>
                
                <div className="p-5 space-y-5">
                  
                  {/* Mode Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Operation Mode</label>
                    <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
                      <button
                        onClick={() => setMode('edit')}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                          mode === 'edit' 
                            ? 'bg-blue-600 text-white shadow-sm' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <Edit className="w-4 h-4" />
                        Edit Date
                      </button>
                      <button
                        onClick={() => setMode('create')}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                          mode === 'create' 
                            ? 'bg-blue-600 text-white shadow-sm' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <PlusSquare className="w-4 h-4" />
                        New Overlay
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2 ml-1">
                      {mode === 'edit' 
                        ? 'For photos that ALREADY have a GPS map overlay.' 
                        : 'For plain photos. Adds a full GPS map overlay from scratch.'}
                    </p>
                  </div>

                  <hr className="border-slate-800" />

                  {/* Create Mode: Address Input */}
                  {mode === 'create' && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location Name / Address</label>
                      <div className="relative">
                         <input 
                          type="text" 
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="e.g. Monas, Jakarta Pusat"
                          className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-slate-600"
                        />
                        <Map className="w-5 h-5 text-slate-500 absolute left-3 top-2.5" />
                      </div>
                    </div>
                  )}

                  {/* Date Input */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">New Date</label>
                    <div className="relative">
                      <input 
                        type="date" 
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-slate-500"
                      />
                      <Calendar className="w-5 h-5 text-slate-500 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  {/* Time Input */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">New Time</label>
                      <div className="relative">
                        <input 
                          type="time" 
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                        <Clock className="w-5 h-5 text-slate-500 absolute left-3 top-2.5" />
                      </div>
                    </div>
                    <div>
                       <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Timezone</label>
                       <select 
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                       >
                         <option value="GMT +07:00" className="bg-slate-800">WIB (GMT+7)</option>
                         <option value="GMT +08:00" className="bg-slate-800">WITA (GMT+8)</option>
                         <option value="GMT +09:00" className="bg-slate-800">WIT (GMT+9)</option>
                         <option value="GMT +00:00" className="bg-slate-800">GMT</option>
                       </select>
                    </div>
                  </div>

                  {/* Preview String */}
                  <div className="bg-blue-950/40 p-3 rounded-lg border border-blue-900/50">
                    <label className="block text-[10px] font-bold text-blue-400 uppercase mb-1">Text Preview</label>
                    <div className="text-sm font-mono text-blue-200 break-words">
                      {generatedString || "Invalid Date/Time"}
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={handleProcess}
                    disabled={isProcessing || !generatedString}
                    className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium text-white transition-all shadow-md
                      ${isProcessing || !generatedString 
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:shadow-lg hover:shadow-blue-900/20'
                      }`}
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5" />
                        {mode === 'edit' ? 'Update Photo' : 'Generate Overlay'}
                      </>
                    )}
                  </button>
                  
                  {error && (
                    <div className="bg-red-900/20 text-red-400 border border-red-900/30 text-sm p-3 rounded-lg flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <p>{error}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Preview */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Image Container */}
              <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 p-2 min-h-[400px] flex flex-col">
                 <div className="flex-1 relative bg-slate-950 rounded-lg overflow-hidden flex items-center justify-center border border-slate-800/50">
                    
                    {/* Before/After View */}
                    {!resultImage ? (
                      <div className="relative w-full h-full flex items-center justify-center">
                         <img 
                          src={previewUrl!} 
                          alt="Original" 
                          className="max-h-[600px] w-auto max-w-full object-contain"
                        />
                        <div className="absolute top-4 left-4 bg-black/80 text-white text-xs px-2 py-1 rounded backdrop-blur-sm border border-white/10">
                          Original
                        </div>
                      </div>
                    ) : (
                      <div className="relative w-full h-full flex items-center justify-center">
                         <img 
                          src={resultImage} 
                          alt="Processed" 
                          className="max-h-[600px] w-auto max-w-full object-contain"
                        />
                         <div className="absolute top-4 left-4 bg-green-500/90 text-white text-xs px-2 py-1 rounded shadow-sm backdrop-blur-sm">
                          Processed Result
                        </div>
                      </div>
                    )}

                 </div>

                 {/* Result Actions */}
                 {resultImage && (
                   <div className="mt-4 flex justify-between items-center px-2">
                      <button 
                        onClick={() => setResultImage(null)}
                        className="text-slate-400 hover:text-slate-200 text-sm flex items-center gap-1 transition-colors"
                      >
                         Show Original
                      </button>
                      <a 
                        href={resultImage} 
                        download={`gps-${mode}-${date}.png`}
                        className="bg-green-600 hover:bg-green-500 text-white px-5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Download Image
                      </a>
                   </div>
                 )}
              </div>
              
              {/* Instructions / Tips */}
              <div className="bg-indigo-950/20 border border-indigo-900/30 rounded-xl p-4 flex items-start gap-3">
                 <div className="bg-indigo-900/50 p-2 rounded-full text-indigo-400 shrink-0">
                    <AlertCircle className="w-5 h-5" />
                 </div>
                 <div>
                    <h4 className="text-sm font-bold text-indigo-200">How it works</h4>
                    <p className="text-xs text-indigo-300 mt-1 leading-relaxed">
                      {mode === 'edit' 
                        ? 'AI identifies the text layer at the bottom, masks the old date, and generates new pixels that mimic the original font.'
                        : 'AI analyzes your photo and synthesizes a realistic GPS map overlay with the details you provided, matching the perspective and lighting.'}
                    </p>
                 </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
