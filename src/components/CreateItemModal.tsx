import React, { useState } from 'react';
import { createItem } from '../utils/items';
import { useAuth } from '../contexts/AuthContext';
import PremiumButton from './PremiumButton';
import PremiumInput from './PremiumInput';

interface CreateItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onItemCreated: () => void;
  groupId: string;
}

const categories = [
  '전자제품',
  '의류',
  '도서',
  '생활용품',
  '스포츠/레저',
  '뷰티/미용',
  '가구/인테리어',
  '기타'
];

const CreateItemModal: React.FC<CreateItemModalProps> = ({ 
  isOpen, 
  onClose, 
  onItemCreated,
  groupId 
}) => {
  const { currentUser, userData } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    condition: 'good' as 'excellent' | 'good' | 'fair',
    category: categories[0]
  });
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length + images.length > 5) {
      setError('이미지는 최대 5개까지 업로드할 수 있습니다.');
      return;
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        setError('이미지 파일만 업로드할 수 있습니다.');
        return false;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB
        setError('이미지 크기는 5MB 이하여야 합니다.');
        return false;
      }
      return true;
    });

    const newImages = [...images, ...validFiles];
    setImages(newImages);

    // 미리보기 생성
    const newPreviews = [...imagePreviews];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          newPreviews.push(e.target.result as string);
          setImagePreviews([...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });
    
    setError('');
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser || !userData) {
      setError('로그인이 필요합니다.');
      return;
    }

    if (!formData.title.trim()) {
      setError('물건 이름을 입력해주세요.');
      return;
    }

    if (images.length === 0) {
      setError('최소 1개의 이미지를 업로드해주세요.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await createItem(
        formData.title.trim(),
        formData.description.trim(),
        formData.condition,
        formData.category,
        images,
        currentUser.uid,
        userData.displayName || '익명',
        groupId
      );
      
      handleClose();
      onItemCreated();
    } catch (error) {
      setError(error instanceof Error ? error.message : '물건 등록 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      condition: 'good',
      category: categories[0]
    });
    setImages([]);
    setImagePreviews([]);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-navy-900/80 via-navy-800/70 to-gold-100/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-gradient-to-br from-white via-gold-50 to-gold-100 border-2 border-gold-100 shadow-premium-lg rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-float-up">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-extrabold gradient-text font-premium tracking-tight">물건 등록하기</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gold-50 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-gold-400"
              aria-label="닫기"
            >
              <svg className="w-7 h-7 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <div className="bg-gradient-to-r from-red-50 via-white to-red-100 border-2 border-red-200 rounded-2xl p-5 shadow-sm animate-shake">
                <div className="flex items-center space-x-3">
                  <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="text-red-700 text-base font-semibold font-premium">{error}</span>
                </div>
              </div>
            )}

            <PremiumInput
              label="물건 이름"
              name="title"
              placeholder="예: 아이패드 프로, 운동화, 소설책"
              value={formData.title}
              onChange={handleChange}
              required
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              }
              className="text-lg font-premium"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  카테고리 <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="input-premium"
                  required
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  상태 <span className="text-red-500">*</span>
                </label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  className="input-premium"
                  required
                >
                  <option value="excellent">최상 - 거의 새것 같음</option>
                  <option value="good">상 - 사용감 약간 있음</option>
                  <option value="fair">중 - 사용감 있으나 사용 가능</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-base font-medium text-navy-900 font-premium">
                설명 <span className="text-gray-400">(선택사항)</span>
              </label>
              <textarea
                name="description"
                placeholder="물건에 대한 자세한 설명을 작성해주세요"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="input-premium resize-none text-base"
              />
            </div>

            {/* 이미지 업로드 */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                사진 <span className="text-red-500">*</span>
                <span className="text-gray-400 text-xs ml-2">(최대 5개, 각 5MB 이하)</span>
              </label>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                  disabled={images.length >= 5}
                />
                <label 
                  htmlFor="image-upload" 
                  className={`cursor-pointer ${images.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="space-y-2">
                    <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <div className="text-gray-600">
                      <span className="font-medium text-primary-600">클릭하여 이미지 선택</span>
                      <p className="text-sm">PNG, JPG, GIF 등</p>
                    </div>
                  </div>
                </label>
              </div>

              {/* 이미지 미리보기 */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`미리보기 ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-gradient-to-r from-blue-50 via-white to-blue-100 border-2 border-blue-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="text-blue-700 text-base font-premium">
                  <p className="font-semibold mb-1">등록 후에는:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• 그룹 멤버들이 물건을 확인할 수 있습니다</li>
                    <li>• 교환 제안을 받을 수 있습니다</li>
                    <li>• 언제든지 수정하거나 삭제할 수 있습니다</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <PremiumButton
                variant="secondary"
                className="flex-1 text-lg py-3"
                onClick={handleClose}
                disabled={loading}
              >
                취소
              </PremiumButton>
              <PremiumButton
                className="flex-1 text-lg py-3"
                loading={loading}
                disabled={loading}
              >
                {loading ? '등록 중...' : '물건 등록'}
              </PremiumButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateItemModal;