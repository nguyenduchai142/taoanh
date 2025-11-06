import React from 'react';
import DownloadIcon from './icons/DownloadIcon';
import SpinnerIcon from './icons/SpinnerIcon';

interface ResultCardProps {
  title: string;
  imageUrl: string | null;
  isLoading: boolean;
}

const ResultCard: React.FC<ResultCardProps> = ({ title, imageUrl, isLoading }) => {
  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    const fileName = `${title.replace(/\s/g, '_')}_AI_ID_Photo.png`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-md font-bold mb-2">{title}</h3>
      <div className="w-full aspect-[4/6] bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
        {isLoading ? (
          <SpinnerIcon />
        ) : imageUrl ? (
          <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
           <div className="w-full h-full bg-gray-100"></div>
        )}
      </div>
      <button
        onClick={handleDownload}
        disabled={!imageUrl || isLoading}
        className="mt-4 w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300"
      >
        <DownloadIcon className="mr-2" />
        Tải về ảnh PNG
      </button>
    </div>
  );
};

export default ResultCard;
