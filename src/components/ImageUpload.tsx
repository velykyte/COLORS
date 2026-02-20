import { useState, useRef } from 'react';
import { compressImageToDataURL } from '../utils/imageCompression';
import { extractColors } from '../utils/colorExtraction';

interface ImageUploadProps {
  onPaletteGenerated: (imageDataUrl: string, colors: string[]) => void;
}

export function ImageUpload({ onPaletteGenerated }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/^image\/(jpeg|jpg|png)$/i)) {
      alert('boohoo!');
      return;
    }

    setIsUploading(true);
    try {
      const compressedDataUrl = await compressImageToDataURL(file);
      setPreview(compressedDataUrl);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (error) {
      console.error('Error compressing image:', error);
      alert('boohoo!');
    } finally {
      setIsUploading(false);
    }
  };

  const handleExtractColors = async () => {
    if (!preview) return;
    setIsExtracting(true);
    try {
      const colors = await extractColors(preview, 6);
      onPaletteGenerated(preview, colors);
    } catch (error) {
      console.error('Error extracting colors:', error);
      alert('boohoo!');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="image-upload">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <button
        onClick={handleClick}
        disabled={isUploading}
        className="upload-button"
      >
        {isUploading ? 'Processing...' : 'Upload Image'}
      </button>
      {uploadSuccess && (
        <div className="upload-success-message">great success!</div>
      )}
      {preview && (
        <div className="preview-container">
          <img src={preview} alt="Preview" className="preview-image" />
          <button
            type="button"
            onClick={handleExtractColors}
            disabled={isExtracting}
            className="extract-button"
          >
            {isExtracting ? 'Extracting...' : 'Extract dominant colors'}
          </button>
        </div>
      )}
    </div>
  );
}
