import React, { useState, useCallback } from 'react';
import { OUTFIT_OPTIONS } from './constants';
import { Outfit } from './types';
import ImageUploader from './components/ImageUploader';
import ResultCard from './components/ResultCard';
import SpinnerIcon from './components/icons/SpinnerIcon';
import { generateIdPhoto } from './services/geminiService';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit>(OUTFIT_OPTIONS[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [whiteBgResult, setWhiteBgResult] = useState<string | null>(null);
  const [blueBgResult, setBlueBgResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    setUploadedImage(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setWhiteBgResult(null);
    setBlueBgResult(null);
    setError(null);
  };

  const handleProcessClick = useCallback(async () => {
    if (!uploadedImage) {
      setError("Vui lòng tải ảnh chân dung lên trước.");
      return;
    }

    setIsLoading(true);
    setWhiteBgResult(null);
    setBlueBgResult(null);
    setError(null);

    try {
      const whiteBgPromise = generateIdPhoto(uploadedImage, selectedOutfit.value, 'white');
      const blueBgPromise = generateIdPhoto(uploadedImage, selectedOutfit.value, 'royal blue');

      const [whiteResult, blueResult] = await Promise.all([whiteBgPromise, blueBgPromise]);

      if (whiteResult) {
        setWhiteBgResult(`data:image/png;base64,${whiteResult}`);
      } else {
        setError("Không thể tạo ảnh với nền trắng.");
      }
      
      if (blueResult) {
        setBlueBgResult(`data:image/png;base64,${blueResult}`);
      } else {
        setError(prev => prev ? `${prev} Và không thể tạo ảnh với nền xanh.` : "Không thể tạo ảnh với nền xanh.");
      }

    } catch (err) {
      console.error(err);
      setError("Đã xảy ra lỗi trong quá trình xử lý. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  }, [uploadedImage, selectedOutfit]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
            CoAsia Optics - Tạo ảnh thẻ AI
          </h1>
          <p className="mt-2 text-md text-gray-600 max-w-2xl mx-auto">
            Tải ảnh chân dung lên, app sẽ tự động xử lý khuôn mặt, cắt khung 4x6, đổi nền và thay trang phục bằng AI.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Cài đặt Column */}
          <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
            <h2 className="text-xl font-bold mb-4 text-gray-700">1. Cài đặt</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tải ảnh chân dung</label>
                <ImageUploader onImageUpload={handleImageUpload} imagePreviewUrl={imagePreviewUrl} />
              </div>
              <div>
                <label htmlFor="outfit-select" className="block text-sm font-medium text-gray-700 mb-2">Chọn trang phục AI</label>
                <select
                  id="outfit-select"
                  value={selectedOutfit.value}
                  onChange={(e) => setSelectedOutfit(OUTFIT_OPTIONS.find(o => o.value === e.target.value) || OUTFIT_OPTIONS[0])}
                  className="w-full p-3 bg-white text-gray-800 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                >
                  {OUTFIT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <button
                  onClick={handleProcessClick}
                  disabled={isLoading || !uploadedImage}
                  className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300"
                >
                  {isLoading && <SpinnerIcon className="mr-2" />}
                  {isLoading ? 'Đang tạo ảnh...' : 'Tạo Ảnh'}
                </button>
                {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
              </div>
            </div>
          </div>

          {/* Kết quả Column */}
          <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-3">
            <h2 className="text-xl font-bold mb-4 text-gray-700">2. Kết quả</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <ResultCard title="Nền Trắng" imageUrl={whiteBgResult} isLoading={isLoading} />
              <ResultCard title="Nền Xanh Royal" imageUrl={blueBgResult} isLoading={isLoading} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;