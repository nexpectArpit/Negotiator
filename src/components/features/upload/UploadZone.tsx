'use client';

import React, { useRef, useState } from 'react';
import styles from './UploadZone.module.css';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface UploadZoneProps {
  label: string;
  accept: string;
  file: File | null;
  onFileSelect: (file: File) => void;
  description?: string;
  allowTextEntry?: boolean;
}

export function UploadZone({ label, accept, file, onFileSelect, description, allowTextEntry = false }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'upload' | 'text'>('upload');
  const [textValue, setTextValue] = useState('');

  React.useEffect(() => {
    if (file) {
      setMode('upload');
      // Asynchronously load text content into the editor if it's a readable text file
      if (file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.csv')) {
        file.text().then((text) => {
          setTextValue(text);
        }).catch(() => {
          setTextValue('');
        });
      } else {
        setTextValue('');
      }
    } else {
      setTextValue('');
    }
  }, [file]);

  const handleClick = () => {
    if (mode === 'upload') {
      inputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onFileSelect(selected);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (mode === 'upload') {
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) {
        onFileSelect(dropped);
      }
    }
  };

  const handleTextSave = () => {
    if (!textValue.trim()) return;
    
    // Create a virtual text file from the pasted text
    const textFile = new File([textValue], `${label.toLowerCase().replace(/\s+/g, '-')}-pasted.txt`, {
      type: 'text/plain',
    });
    onFileSelect(textFile);
    setMode('upload'); // Switch back to upload mode to show the success badge and file size
    setTextValue('');
  };

  return (
    <Card className={styles.uploadZone}>
      <div className={styles.header}>
        <h3 className={styles.label}>{label}</h3>
        {file && mode === 'upload' && <span className={styles.successBadge}>✓ {file.name.includes('-pasted.txt') ? 'Saved' : 'Uploaded'}</span>}
      </div>

      {allowTextEntry && (
        <div className={styles.tabs}>
          <button 
            className={`${styles.tab} ${mode === 'upload' ? styles.tabActive : ''}`}
            onClick={() => setMode('upload')}
          >
            File Upload
          </button>
          <button 
            className={`${styles.tab} ${mode === 'text' ? styles.tabActive : ''}`}
            onClick={() => setMode('text')}
          >
            Paste Text
          </button>
        </div>
      )}
      
      {mode === 'upload' ? (
        <div 
          className={`${styles.dropArea} ${file ? styles.hasFile : ''}`}
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input 
            type="file" 
            accept={accept} 
            className={styles.hiddenInput} 
            ref={inputRef}
            onChange={handleFileChange}
          />
          
          {file ? (
            <div className={styles.fileInfo}>
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{(file.size / 1024).toFixed(1)} KB</span>
            </div>
          ) : (
            <div className={styles.prompt}>
              <div className={styles.icon}>↑</div>
              <p>Click to upload or drag and drop</p>
              {description && <p className={styles.description}>{description}</p>}
            </div>
          )}
        </div>
      ) : (
        <div className={styles.textAreaContainer}>
          <textarea
            className={styles.textArea}
            placeholder={`Paste your ${label.toLowerCase()} content here...`}
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
          />
          <div className={styles.textAction}>
            <Button size="sm" onClick={handleTextSave} disabled={!textValue.trim()}>
              Save Text
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
