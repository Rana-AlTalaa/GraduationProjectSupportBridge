import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Eye,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Send,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { gazaCityOptions } from '../../data/gazaLocations';

const SELECTED_BENEFICIARIES_KEY = 'support_bridge_project_selected_beneficiaries';

const labelMaps = {
  regions: {
    gaza: 'غزة',
    north_gaza: 'شمال غزة',
    middle_area: 'الوسطى',
    khan_younis: 'خانيونس',
    rafah: 'رفح',
  },
  statuses: {
    single: 'أعزب',
    married: 'متزوج',
    widowed: 'أرمل',
    divorced: 'مطلق',
  },
  diseases: {
    diabetes: 'سكري',
    pressure: 'ضغط',
    heart: 'القلب',
    cancer: 'سرطان',
    kidney_failure: 'فشل كلوي',
    none: 'لا يوجد',
    no: 'لا يوجد',
  },
  disabilities: {
    physical: 'إعاقة حركية',
    sensory: 'إعاقة حسية',
    mental: 'إعاقة ذهنية',
    psychological: 'إعاقة نفسية',
    none: 'لا يوجد',
    no: 'لا يوجد',
  },
  housings: {
    parents_house: 'بيت أهالي',
    camp: 'مخيم',
    shelter: 'مركز إيواء',
    owned_house: 'بيت ملك',
    rent_house: 'بيت إيجار',
    tent: 'خيمة',
  },
};

const dedicatedFilterOptions = {
  regions: gazaCityOptions.map(({ value, label }) => ({ value, label })),
  diseases: [
    { value: 'diabetes', label: 'سكري' },
    { value: 'pressure', label: 'ضغط' },
    { value: 'heart', label: 'أمراض القلب' },
    { value: 'cancer', label: 'سرطان' },
    { value: 'kidney_failure', label: 'فشل كلوي' },
    { value: 'respiratory_condition', label: 'أمراض الجهاز التنفسي' },
  ],
  statuses: [
    { value: 'single', label: 'أعزب' },
    { value: 'married', label: 'متزوج' },
    { value: 'widowed', label: 'أرمل' },
    { value: 'divorced', label: 'مطلق' },
  ],
  disabilities: [
    { value: 'physical', label: 'إعاقة حركية' },
    { value: 'sensory', label: 'إعاقة حسية' },
    { value: 'mental', label: 'إعاقة ذهنية' },
    { value: 'psychological', label: 'إعاقة نفسية' },
    { value: 'hearing_support', label: 'إعاقة سمعية' },
  ],
  housings: [
    { value: 'parents_house', label: 'بيت العائلة' },
    { value: 'camp', label: 'مخيم' },
    { value: 'shelter', label: 'مركز إيواء' },
    { value: 'temporary_shelter', label: 'مأوى مؤقت' },
    { value: 'owned_house', label: 'بيت ملك' },
    { value: 'rent_house', label: 'بيت إيجار' },
    { value: 'tent', label: 'خيمة' },
  ],
  familySizes: [
    { value: '1-3', label: 'من 1 إلى 3 أفراد' },
    { value: '4-6', label: 'من 4 إلى 6 أفراد' },
    { value: '7+', label: '7 أفراد فأكثر' },
  ],
  ageGroups: [
    { value: '0-5', label: 'من الولادة إلى 5 سنوات' },
    { value: '6-17', label: 'من 6 إلى 17 سنة' },
    { value: '18-59', label: 'من 18 إلى 59 سنة' },
    { value: '60+', label: '60 سنة فأكثر' },
  ],
};

const displayValue = (group, value, fallback = 'غير محدد') => {
  if (!value) {
    return fallback;
  }

  return labelMaps[group]?.[value] || value;
};

const optionFor = (group, value) => ({
  value,
  label: displayValue(group, value),
});

const uniqueOptions = (options) => {
  const seen = new Set();

  return options
    .filter((option) => option?.value)
    .filter((option) => {
      if (seen.has(option.value)) {
        return false;
      }

      seen.add(option.value);
      return true;
    });
};

const FilterInput = ({
  label,
  placeholder = 'الكل',
  type = 'select',
  options = [],
  value,
  onChange,
}) => (
  <div className="flex flex-col gap-2">
    <label className="text-sm font-medium text-white text-right">
      فلترة حسب {label}
    </label>

    {type === 'select' ? (
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-[#061f3d] border border-white/20 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#0875d1] appearance-none cursor-pointer text-white text-right text-sm"
        >
          <option value="">{placeholder}</option>

          {options.map((opt, i) => {
            const optionValue = typeof opt === 'string' ? opt : opt.value;
            const optionLabel = typeof opt === 'string' ? opt : opt.label;

            return (
            <option key={optionValue || i} value={optionValue}>
              {optionLabel}
            </option>
            );
          })}
        </select>

        <ChevronLeft
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60 pointer-events-none"
        />
      </div>
    ) : (
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#061f3d] border border-white/20 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-[#0875d1] text-white text-right placeholder-white/40 text-sm"
      />
    )}
  </div>
);

const SelectBeneficiariesPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || '/associations/create-project';

  // ==============================
  // Filters
  // ==============================

  const [filters, setFilters] = useState({
    region: '',
    disease: '',
    maritalStatus: '',
    disability: '',
    housing: '',
    familySize: '',
    ageGroup: '',
  });

  // ==============================
  // Dynamic Data
  // ==============================

  const [beneficiaries, setBeneficiaries] = useState([]);

  const [loading, setLoading] = useState(false);

  const [selectedBeneficiaries, setSelectedBeneficiaries] = useState([]);

  // ==============================
  // Pagination
  // ==============================

  const [currentPage, setCurrentPage] = useState(1);

  const [totalPages, setTotalPages] = useState(1);

  const [totalResults, setTotalResults] = useState(0);

  // ==============================
  // Filter Options Dynamic
  // ==============================

  const [filterOptions, setFilterOptions] = useState({
    regions: dedicatedFilterOptions.regions,
    diseases: dedicatedFilterOptions.diseases,
    statuses: dedicatedFilterOptions.statuses,
    disabilities: dedicatedFilterOptions.disabilities,
    housings: dedicatedFilterOptions.housings,
  });

  // ==============================
  // Fetch Filter Options
  // ==============================

  const mergeFilterOptions = useCallback((rows) => {
    const householdValue = (beneficiary, key) => beneficiary.household_information?.[key] || '';

    setFilterOptions((current) => ({
      regions: uniqueOptions([
        ...current.regions,
        ...gazaCityOptions.map((city) => ({ value: city.value, label: city.label })),
        ...rows.map((item) => optionFor('regions', item.geographic_location)),
      ]),
      diseases: uniqueOptions([
        ...current.diseases,
        ...rows.map((item) => optionFor('diseases', householdValue(item, 'disease_type'))),
      ]),
      statuses: uniqueOptions([
        ...current.statuses,
        ...rows.map((item) => optionFor('statuses', householdValue(item, 'marital_status'))),
      ]),
      disabilities: uniqueOptions([
        ...current.disabilities,
        ...rows.map((item) => optionFor('disabilities', householdValue(item, 'disability_type'))),
      ]),
      housings: uniqueOptions([
        ...current.housings,
        ...rows.map((item) => optionFor('housings', householdValue(item, 'current_housing_type'))),
      ]),
    }));
  }, []);

  // ==============================
  // Fetch Beneficiaries
  // ==============================

  const fetchBeneficiaries = useCallback(async (page = 1) => {

    try {

      setLoading(true);

      const res = await api.get('/beneficiaries', {
        params: {
          region: filters.region || undefined,
          disease: filters.disease || undefined,
          marital_status: filters.maritalStatus || undefined,
          disability: filters.disability || undefined,
          housing: filters.housing || undefined,
          family_size: filters.familySize || undefined,
          age_group: filters.ageGroup || undefined,
          page,
        },
      });

      mergeFilterOptions(res.data.data || []);

      const rows = res.data.data.map((beneficiary) => {
        const household = beneficiary.household_information || {};
        const region = displayValue('regions', beneficiary.geographic_location);
        const disease = displayValue('diseases', household.disease_type, 'لا يوجد');
        const disability = displayValue('disabilities', household.disability_type, 'لا يوجد');
        const housing = displayValue('housings', household.current_housing_type);
        const status = displayValue('statuses', household.marital_status);

        return {
          id: beneficiary.id,
          name: beneficiary.full_name,
          region,
          details:
            `${beneficiary.humanitarian_condition || 'غير محدد'} - ${beneficiary.address || region} - عدد أفراد العائلة (${beneficiary.family_size}) - ${status} - ${housing} - ${disease} - ${disability}`,
        };
      });

      setBeneficiaries(rows);

      setCurrentPage(res.data.current_page);

      setTotalPages(res.data.last_page);

      setTotalResults(res.data.total);

    } catch {

      setBeneficiaries([]);

      setCurrentPage(page);

      setTotalPages(1);

      setTotalResults(0);

    } finally {

      setLoading(false);

    }
  }, [filters, mergeFilterOptions]);

  // ==============================
  // On Load
  // ==============================

  useEffect(() => {

    const stored = sessionStorage.getItem(SELECTED_BENEFICIARIES_KEY);

    if (stored) {
      try {
        const rows = JSON.parse(stored);
        setSelectedBeneficiaries(rows.map((beneficiary) => beneficiary.id));
      } catch {
        sessionStorage.removeItem(SELECTED_BENEFICIARIES_KEY);
      }
    }

    fetchBeneficiaries();

  }, [fetchBeneficiaries]);

  // ==============================
  // Toggle Checkbox
  // ==============================

  const toggleBeneficiary = (id) => {

    setSelectedBeneficiaries((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // ==============================
  // Save Report
  // ==============================

  const handleSave = async () => {

    try {
      const storedRows = JSON.parse(sessionStorage.getItem(SELECTED_BENEFICIARIES_KEY) || '[]');
      const availableRows = [...storedRows, ...beneficiaries];
      const selectedRows = selectedBeneficiaries
        .map((id) => availableRows.find((beneficiary) => beneficiary.id === id))
        .filter(Boolean)
        .filter((beneficiary, index, rows) =>
          rows.findIndex((row) => row.id === beneficiary.id) === index
        );

      sessionStorage.setItem(SELECTED_BENEFICIARIES_KEY, JSON.stringify(selectedRows));
      navigate(returnTo, {
        state: { selectedBeneficiaries: selectedRows },
      });

    } catch {
      setTotalResults(0);

    }
  };

  // ==============================
  // Pagination Array
  // ==============================

  const pages = useMemo(() => {

    return Array.from(
      { length: totalPages },
      (_, i) => i + 1
    );

  }, [totalPages]);

  return (
    <div className="min-h-screen bg-white font-sans" dir="rtl">

      {/* Header */}
      <header className="bg-[#0b4f86] text-white p-4 md:p-6">

        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-3xl text-center font-bold">

            اختيار المستفيدين الذين يمتلكون الأحقية بإستلام المساعدة

          </h1>

        </div>

      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* Filters */}
        <section className="bg-[#0b4f86] rounded-2xl p-6 md:p-8">

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">

            <FilterInput
              label="المنطقة الجغرافية"
              options={filterOptions.regions}
              value={filters.region}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  region: value,
                }))
              }
            />

            <FilterInput
              label="وجود حالة مرضية بالعائلة"
              options={filterOptions.diseases}
              value={filters.disease}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  disease: value,
                }))
              }
            />

            <FilterInput
              label="الحالة الاجتماعية"
              options={filterOptions.statuses}
              value={filters.maritalStatus}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  maritalStatus: value,
                }))
              }
            />

            <FilterInput
              label="الإعاقة"
              options={filterOptions.disabilities}
              value={filters.disability}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  disability: value,
                }))
              }
            />

            <FilterInput
              label="نوع الإقامة"
              options={filterOptions.housings}
              value={filters.housing}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  housing: value,
                }))
              }
            />

            <FilterInput
              label="عدد أفراد الأسرة"
              options={dedicatedFilterOptions.familySizes}
              value={filters.familySize}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  familySize: value,
                }))
              }
            />

            <FilterInput
              label="الفئة العمرية للمستفيد"
              options={dedicatedFilterOptions.ageGroups}
              value={filters.ageGroup}
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  ageGroup: value,
                }))
              }
            />

          </div>
          <div className="flex justify-center mt-8">
            <button
              onClick={() => {
                setFilters({
                  region: '',
                  disease: '',
                  maritalStatus: '',
                  disability: '',
                  housing: '',
                  familySize: '',
                  ageGroup: '',
                });
                setCurrentPage(1);
              }}
              className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-2.5 font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-[#0b4f86] focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              <RotateCcw size={18} />
              إعادة ضبط الفلاتر
            </button>
          </div>
        </section>

        {/* Results */}
        <section className="bg-[#d8e5e3] rounded-2xl overflow-hidden border border-gray-200">

          {/* Header */}
          <div className="p-5 flex justify-between items-center">

            <span className="text-sm text-gray-500">
              {totalResults} نتيجة
            </span>

            <h2 className="text-xl font-bold text-gray-800">
              أسماء المستفيدين
            </h2>

          </div>

          {/* Loading */}
          {loading ? (

            <div className="flex justify-center items-center py-16">

              <Loader2
                className="animate-spin text-[#0b4f86]"
                size={40}
              />

            </div>

          ) : (

            <>
              {/* List */}
              <div className="bg-white divide-y divide-gray-100 mx-4 rounded-2xl overflow-hidden mb-4">

                {beneficiaries.length > 0 ? (

                  beneficiaries.map((item) => (

                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 hover:bg-gray-50 transition"
                    >

                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={selectedBeneficiaries.includes(item.id)}
                        onChange={() =>
                          toggleBeneficiary(item.id)
                        }
                        className="w-5 h-5 rounded border-gray-300 accent-[#0875d1] cursor-pointer"
                      />

                      {/* Info */}
                      <div className="flex-1 text-right">

                        <span className="font-bold text-lg text-gray-800 block">
                          {item.name}
                        </span>

                        <span className="text-sm text-gray-500 leading-relaxed">
                          {item.details}
                        </span>

                      </div>

                      {/* View */}
                      <button
                        onClick={() =>
                          navigate(`/associations/beneficiary-profile/${item.id}`)
                        }
                        className="text-[#0b4f86] hover:opacity-70 transition"
                      >
                        <Eye size={20} />
                      </button>

                    </div>

                  ))

                ) : (

                  <div className="p-10 text-center text-gray-400">
                    لا توجد نتائج مطابقة للفلاتر المختارة
                  </div>

                )}

              </div>

              {/* Pagination */}
              <div className="p-4 flex justify-center items-center gap-2">

                {/* Prev */}
                <button
                  disabled={currentPage === 1}
                  onClick={() => {
                    if (currentPage > 1) {
                      fetchBeneficiaries(currentPage - 1);
                    }
                  }}
                  className="p-2 hover:bg-gray-200 rounded disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>

                {/* Pages */}
                {pages.map((page) => (

                  <button
                    key={page}
                    onClick={() => fetchBeneficiaries(page)}
                    className={`px-3 py-1 rounded text-sm transition ${
                      currentPage === page
                        ? 'bg-[#0b4f86] text-white'
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {page}
                  </button>

                ))}

                {/* Next */}
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    if (currentPage < totalPages) {
                      fetchBeneficiaries(currentPage + 1);
                    }
                  }}
                  className="p-2 hover:bg-gray-200 rounded disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

              </div>

              <div className="border-t border-slate-200 bg-white/70 px-4 py-5">
                <div className="flex justify-center">
                  <button
                    onClick={handleSave}
                    disabled={selectedBeneficiaries.length === 0}
                    className="group inline-flex min-w-[280px] items-center justify-center gap-3 rounded-xl bg-gradient-to-l from-[#0aa06e] to-[#0875d1] px-7 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-900/20 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:scale-100"
                  >
                    <Send size={19} className="transition-transform duration-300 group-hover:-translate-x-1" />
                    حفظ وإرسال التقرير للمندوب
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
                      {selectedBeneficiaries.length}
                    </span>
                  </button>
                </div>
              </div>

            </>
          )}

        </section>

      </main>

    </div>
  );
};

export default SelectBeneficiariesPage;
