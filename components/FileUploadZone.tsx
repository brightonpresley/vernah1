
import React, { useState, useRef } from 'react';
import { FileNode } from '../types';

interface FileUploadZoneProps {
  onComplete: (file: FileNode) => void;
  label?: string;
  accept?: string;
}

const FileUploadZone: React.FC<FileUploadZoneProps> = ({ onComplete, label, accept }) => {
  const [transfer, setTransfer] = useState<{ progress: number; name: string; status: 'idle' | 'active' | 'error' }>({
    progress: 0,
    name: '',
    status: 'idle'
  });
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const simulateUpload = (file: File) => {
    setTransfer({ progress: 0, name: file.name, status: 'active' });

    // Read file as Data URL so uploaded assets can be persisted client-side
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;

      // Simulate V-SEC encryption and chunked upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
          clearInterval(interval);
          setTransfer({ progress: 100, name: file.name, status: 'idle' });

          const fileNode: FileNode = {
            id: Math.random().toString(36).substr(2, 9),
            name: file.name,
            size: file.size,
            type: file.type,
            url: dataUrl,
            timestamp: new Date().toLocaleTimeString(),
            status: 'verified'
          };
          onComplete(fileNode);
        } else {
          setTransfer(prev => ({ ...prev, progress }));
        }
      }, 200);
    };

    reader.onerror = () => {
      setTransfer({ progress: 0, name: file.name, status: 'error' });
      alert('V-SEC: Upload failed to read file.');
    };

    reader.readAsDataURL(file);
  };

  const validateAndUpload = (file: File) => {
    if (file.size > 50 * 1024 * 1024) { // 50MB Limit
      alert("V-SEC: Payload exceeds 50MB security threshold.");
      return;
    }
    
    // Check if file matches accepted types if provided
    if (accept && accept !== '*/*') {
      const acceptedTypes = accept.split(',').map(t => t.trim());
      const fileType = file.type;
      const isAccepted = acceptedTypes.some(type => {
        if (type.endsWith('/*')) {
          return fileType.startsWith(type.replace('/*', ''));
        }
        // Check for specific mime type or extension
        return fileType === type || file.name.toLowerCase().endsWith(type.toLowerCase());
      });
      
      if (!isAccepted) {
        alert(`V-SEC: Format node ${file.type || 'unknown'} rejected by destination registry.`);
        return;
      }
    }
    simulateUpload(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndUpload(file);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndUpload(file);
    }
  };

  return (
    <div className="w-full">
      {transfer.status === 'active' ? (
        <div className="glass p-6 rounded-3xl border border-orange-500/30 animate-pulse">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg orange-gradient flex items-center justify-center text-xs">📄</div>
              <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[150px]">{transfer.name}</span>
            </div>
            <span className="text-[10px] font-black text-orange-500">{Math.round(transfer.progress)}%</span>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full orange-gradient transition-all duration-300 shadow-[0_0_15px_rgba(255,107,0,0.5)]" 
              style={{ width: `${transfer.progress}%` }} 
            />
          </div>
          <p className="text-[8px] text-gray-600 font-black uppercase tracking-[0.3em] mt-3 text-center">Encrypting Transmission Node...</p>
        </div>
      ) : (
        <div 
          onClick={() => fileInputRef.current?.click()}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`glass border-2 border-dashed p-8 rounded-[32px] flex flex-col items-center justify-center cursor-pointer transition-all group ${
            isDragging 
              ? 'border-orange-500 bg-orange-500/10 scale-[1.02]' 
              : 'border-white/10 hover:border-orange-500/50 hover:bg-orange-500/5'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept={accept}
          />
          <div className={`text-3xl mb-3 transition-transform ${isDragging ? 'scale-125' : 'group-hover:scale-110'}`}>
            {isDragging ? '📥' : '📤'}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-white text-center">
            {isDragging ? "Drop to Sync Node" : (label || "Upload Verification Node")}
          </p>
          <p className="text-[8px] text-gray-700 font-black uppercase tracking-widest mt-1 italic">V-SEC SECURED • MAX 50MB</p>
        </div>
      )}
    </div>
  );
};

export default FileUploadZone;
