import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, QrCode } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

const BeneficiaryRow = ({
  beneficiary,
  selectedBeneficiaries,
  handleSelectBeneficiary,
}) => {
  return (
    <div className="flex items-center justify-between p-3 md:p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">

      {/* Name + Checkbox */}
      <div className="flex items-center gap-2 md:gap-4 min-w-[120px] md:min-w-[180px] justify-start">

        <button
          onClick={() => handleSelectBeneficiary(beneficiary.id)}
          className={`w-5 h-5 md:w-6 md:h-6 border-2 rounded flex-shrink-0 transition-all
            ${
              selectedBeneficiaries.includes(beneficiary.id)
                ? 'bg-emerald-700 border-emerald-700'
                : 'border-emerald-800 bg-emerald-50'
            }`}
        />

        <span className="font-bold text-emerald-900 text-sm md:text-lg">
          {beneficiary.name}
        </span>

      </div>

      {/* Details */}
      <div className="flex-grow px-2 md:px-4 text-right">
        <p className="text-[10px] md:text-xs text-gray-400 leading-relaxed line-clamp-2 md:line-clamp-none">
          {beneficiary.details}
        </p>
      </div>

      {/* QR */}
      <div className="flex-shrink-0 text-emerald-800">
        <div className="p-1 border-2 border-emerald-800 rounded">
          <QrCode size={24} className="md:w-8 md:h-8" />
        </div>
      </div>

    </div>
  );
};

const BeneficiaryReport = () => {
  const navigate = useNavigate();

  // =========================
  // STATES
  // =========================

  const [beneficiaries, setBeneficiaries] = useState([]);

  const [selectedBeneficiaries, setSelectedBeneficiaries] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [totalPages, setTotalPages] = useState(1);

  // =========================
  // FETCH BENEFICIARIES
  // =========================

  useEffect(() => {
    fetchBeneficiaries(currentPage);
  }, [currentPage]);

  const fetchBeneficiaries = async (page) => {
    try {

      const response = await api.get('/beneficiaries', { params: { page } });
      const data = response.data;

      // BACKEND DATA
      setBeneficiaries((data.data || []).map((beneficiary) => ({
        id: beneficiary.id,
        name: beneficiary.full_name,
        details: `${beneficiary.address || ''} - ${beneficiary.geographic_location || ''} - عدد أفراد العائلة (${beneficiary.family_size || 0})`,
      })));

      setCurrentPage(data.current_page);

      setTotalPages(data.last_page);

    } catch (error) {

      console.log(error);

      setBeneficiaries([]);
      setTotalPages(1);
    }
  };

  // =========================
  // SELECT BENEFICIARY
  // =========================

  const handleSelectBeneficiary = (id) => {

    setSelectedBeneficiaries((prev) => {

      if (prev.includes(id)) {

        return prev.filter((item) => item !== id);

      } else {

        return [...prev, id];
      }
    });
  };

  // =========================
  // SEND REPORT
  // =========================

  const sendReport = async () => {

    try {

      await api.post('/messages/send', {
        message: `تقرير مستفيدين: ${selectedBeneficiaries.join(', ')}`,
      });

      navigate('/delegate/report');

    } catch (error) {

      console.log(error);
    }
  };

  // =========================
  // PAGINATION
  // =========================

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans" dir="rtl">

      {/* Header */}
      <header className="bg-[#005c4b] text-white pt-4 md:pt-6 pb-12 md:pb-20 px-4 md:px-6">

        <h1 className="text-center text-2xl md:text-4xl font-bold mt-6 md:mt-12 mb-2 md:mb-4 tracking-wide">
          تقرير المستفيدين
        </h1>

      </header>

      {/* Main */}
      <main className="flex-grow mt-4 md:mt-8 px-3 md:px-4 mb-8 md:mb-10">

        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-emerald-800">

          {/* Header */}
          <div className="bg-[#005c4b] p-3 md:p-4 text-center">

            <h2 className="text-white text-base md:text-xl font-medium">
              أسماء المستفيدين
            </h2>

          </div>

          {/* List */}
          <div className="bg-white">

            {beneficiaries.map((beneficiary) => (

              <BeneficiaryRow
                key={beneficiary.id}
                beneficiary={beneficiary}
                selectedBeneficiaries={selectedBeneficiaries}
                handleSelectBeneficiary={handleSelectBeneficiary}
              />

            ))}

          </div>

          {/* Pagination */}
          <div className="bg-[#005c4b] py-2.5 md:py-3 px-4 md:px-6 flex justify-center items-center gap-3 md:gap-4">

            {/* Prev */}
            <button
              onClick={() =>
                currentPage > 1 &&
                handlePageChange(currentPage - 1)
              }
              className="text-white hover:opacity-100"
            >
              <ChevronRight size={18} className="md:w-5 md:h-5" />
            </button>

            {/* Pages */}
            <div className="flex gap-3 md:gap-4 items-center">

              {[...Array(totalPages)].map((_, index) => {

                const page = index + 1;

                return (
                  <span
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-md text-xs md:text-sm font-bold cursor-pointer
                      ${
                        currentPage === page
                          ? 'bg-emerald-300 text-emerald-900'
                          : 'text-white'
                      }`}
                  >
                    {page}
                  </span>
                );
              })}

            </div>

            {/* Next */}
            <button
              onClick={() =>
                currentPage < totalPages &&
                handlePageChange(currentPage + 1)
              }
              className="text-white hover:opacity-100"
            >
              <ChevronLeft size={18} className="md:w-5 md:h-5" />
            </button>

          </div>

        </div>

        {/* Send */}
        <div className="flex justify-center mt-6 md:mt-8">

          <button
            onClick={sendReport}
            className="bg-[#2bb29b] hover:bg-[#249a86] text-white px-8 md:px-12 py-2.5 md:py-3 rounded-xl text-base md:text-xl font-bold shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            إرسال تقرير للمؤسسة
          </button>

        </div>

      </main>

    </div>
  );
};

export default BeneficiaryReport;
